// DOM Elements
const askBtn = document.getElementById('askBtn');
const insightPanel = document.getElementById('insightPanel');
const contentContainer = document.getElementById('aiContentContainer');
const micBtn = document.getElementById('micBtn');
const iconMicOn = document.getElementById('iconMicOn');
const iconMicOff = document.getElementById('iconMicOff');
const visualizer = document.getElementById('audioVisualizer');
const endMeetingBtn = document.getElementById('endMeetingBtn');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');

// State
let isPanelOpen = false;
let isMuted = false;
let apiTimeout;
let meetingId = null;
let isRecording = false;

// Audio WebSocket connections
let micSocket = null;
let systemSocket = null;
let audioContext = null;
let micStream = null;
let systemStream = null;

// Audio configuration
const SAMPLE_RATE = 16000;
const WS_BASE_URL = 'ws://localhost:8000/api/meetings/ws/audio';

// Get API key and JWT from environment or Electron
let API_KEY = '';
let JWT_TOKEN = '';

// Initialize recording - receives meeting_id from main window via IPC
async function initializeRecording(passedMeetingId) {
    try {
        // Get credentials from Electron main process
        if (window.electronAPI) {
            const credentials = await window.electronAPI.invoke('get-api-credentials');
            if (credentials) {
                API_KEY = credentials.apiKey || '';
                JWT_TOKEN = credentials.jwtToken || '';
            }
        }

        if (passedMeetingId) {
            meetingId = passedMeetingId;
            console.log('Using existing meeting:', meetingId);
            updateRecordingStatus('connected', 'Connected to meeting');
            await startAudioCapture();
        } else {
            console.warn('No meeting ID provided, creating new meeting...');
            await createNewMeeting();
        }
    } catch (error) {
        console.error('Failed to initialize recording:', error);
        updateRecordingStatus('error', 'Failed to initialize: ' + error.message);
    }
}

// Create a new meeting
async function createNewMeeting() {
    try {
        const response = await fetch('/api/meetings/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-API-Key': API_KEY,
                'Authorization': `Bearer ${JWT_TOKEN}`,
            },
            body: JSON.stringify({ vc_id: 'default-vc' }),
        });

        if (response.ok) {
            const data = await response.json();
            meetingId = data.meeting_id;
            console.log('Meeting created:', meetingId);
            updateRecordingStatus('connected', 'Meeting created');
            await startAudioCapture();
        } else {
            const errorText = await response.text();
            console.error('Failed to create meeting:', response.status, errorText);
            updateRecordingStatus('error', 'Failed to create meeting');
        }
    } catch (error) {
        console.error('Failed to create meeting:', error);
        updateRecordingStatus('error', 'Connection error');
    }
}

// Update recording status indicator
function updateRecordingStatus(status, message) {
    const statusIndicator = document.getElementById('recordingStatus');
    if (statusIndicator) {
        statusIndicator.className = 'recording-status ' + status;
        statusIndicator.title = message;
    }
    console.log(`Recording status: ${status} - ${message}`);
}

// Start audio capture
async function startAudioCapture() {
    try {
        audioContext = new AudioContext({ sampleRate: SAMPLE_RATE });

        // Get microphone stream
        micStream = await navigator.mediaDevices.getUserMedia({
            audio: {
                sampleRate: SAMPLE_RATE,
                channelCount: 1,
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
            },
        });

        // Try to get system audio (may not be available)
        try {
            if (window.electronAPI) {
                const sources = await window.electronAPI.invoke('get-desktop-sources');
                if (sources && sources.length > 0) {
                    const screenSource = sources.find(s =>
                        s.name === 'Entire Screen' || s.name === 'Screen 1' || s.id.startsWith('screen:')
                    );
                    if (screenSource) {
                        systemStream = await navigator.mediaDevices.getUserMedia({
                            audio: {
                                mandatory: {
                                    chromeMediaSource: 'desktop',
                                },
                            },
                            video: {
                                mandatory: {
                                    chromeMediaSource: 'desktop',
                                    chromeMediaSourceId: screenSource.id,
                                },
                            },
                        });
                        systemStream.getVideoTracks().forEach(track => track.stop());
                    }
                }
            }
        } catch (e) {
            console.warn('System audio not available:', e);
        }

        // Connect WebSockets
        await connectWebSockets();

        isRecording = true;
        console.log('Recording started');
    } catch (error) {
        console.error('Failed to start audio capture:', error);
    }
}

// Connect to WebSocket endpoints
async function connectWebSockets() {
    if (!meetingId) return;

    // Connect mic WebSocket
    if (micStream) {
        micSocket = await createWebSocket(`${WS_BASE_URL}/mic/${meetingId}`, 'mic');
        if (micSocket) {
            setupAudioProcessor(micStream, micSocket, 'mic');
        }
    }

    // Connect system audio WebSocket
    if (systemStream) {
        systemSocket = await createWebSocket(`${WS_BASE_URL}/system/${meetingId}`, 'system');
        if (systemSocket) {
            setupAudioProcessor(systemStream, systemSocket, 'system');
        }
    }
}

// Create WebSocket with handshake
function createWebSocket(url, type) {
    return new Promise((resolve) => {
        const socket = new WebSocket(url);
        let handshakeComplete = false;

        socket.onopen = () => {
            console.log(`${type} WebSocket connected`);
        };

        socket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'handshake_required') {
                    socket.send(JSON.stringify({ x_api_key: API_KEY }));
                } else if (data.type === 'handshake_ok') {
                    handshakeComplete = true;
                    console.log(`${type} WebSocket authenticated`);
                    resolve(socket);
                } else if (data.type === 'transcript') {
                    console.log('Transcript:', data);
                }
            } catch (e) {
                console.error('WebSocket message error:', e);
            }
        };

        socket.onerror = () => {
            if (!handshakeComplete) resolve(null);
        };

        socket.onclose = () => {
            console.log(`${type} WebSocket closed`);
        };

        setTimeout(() => {
            if (!handshakeComplete) {
                socket.close();
                resolve(null);
            }
        }, 10000);
    });
}

// Setup audio processor for WebSocket streaming
function setupAudioProcessor(stream, socket, type) {
    if (!audioContext || !socket) return;

    const source = audioContext.createMediaStreamSource(stream);
    const processor = audioContext.createScriptProcessor(4096, 1, 1);

    processor.onaudioprocess = (event) => {
        // Skip if muted (only for mic)
        if (type === 'mic' && isMuted) return;

        // Skip if socket not ready
        if (socket.readyState !== WebSocket.OPEN) return;

        const inputData = event.inputBuffer.getChannelData(0);

        // Convert Float32 to Int16 PCM
        const int16Array = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
            const s = Math.max(-1, Math.min(1, inputData[i]));
            int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }

        socket.send(int16Array.buffer);
    };

    source.connect(processor);
    processor.connect(audioContext.destination);
}

// Stop recording and cleanup
async function stopRecording() {
    if (micSocket) {
        micSocket.close();
        micSocket = null;
    }
    if (systemSocket) {
        systemSocket.close();
        systemSocket = null;
    }
    if (micStream) {
        micStream.getTracks().forEach(track => track.stop());
        micStream = null;
    }
    if (systemStream) {
        systemStream.getTracks().forEach(track => track.stop());
        systemStream = null;
    }
    if (audioContext) {
        await audioContext.close();
        audioContext = null;
    }
    isRecording = false;
    console.log('Recording stopped');
}

// Initialize recording when window loads
window.addEventListener('load', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const passedMeetingId = urlParams.get('meetingId');

    if (window.electronAPI) {
        window.electronAPI.invoke('get-current-meeting-id').then((id) => {
            if (id && !passedMeetingId) {
                initializeRecording(id);
            }
        }).catch(() => { });
    }

    if (passedMeetingId) {
        initializeRecording(passedMeetingId);
    } else {
        setTimeout(() => {
            if (!meetingId) {
                initializeRecording(null);
            }
        }, 500);
    }
});

// --- End Meeting Button ---
endMeetingBtn.addEventListener('click', async () => {
    await stopRecording();
    if (window.electronAPI) {
        window.electronAPI.send('end-session-and-show-diff', { meetingId });
    }
});

// --- CORE LOGIC: API Fetch with 10s Timer ---
async function runAIFetchLogic(query = null) {
    renderLoadingState();
    if (apiTimeout) clearTimeout(apiTimeout);

    apiTimeout = setTimeout(() => {
        console.log("API Timed out after 10 seconds");
        renderErrorState("Request timed out");
    }, 10000);

    try {
        let resultText;
        if (window.electronAPI) {
            resultText = await window.electronAPI.invoke('get-ai-insights', { query });
        } else {
            const response = await fetch('/api/get-insights', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query }),
            });
            if (!response.ok) throw new Error(`Server status: ${response.status}`);
            resultText = await response.text();
        }
        clearTimeout(apiTimeout);
        renderAIContent(resultText);

    } catch (error) {
        console.error(error);
        clearTimeout(apiTimeout);
        renderErrorState(error.message);
    }
}

window.retryFetch = function () {
    runAIFetchLogic();
};

// --- 1. ASK BUTTON (Trigger) ---
askBtn.addEventListener('click', async () => {
    isPanelOpen = !isPanelOpen;

    if (isPanelOpen) {
        insightPanel.classList.remove('panel-hidden');
        insightPanel.classList.add('panel-visible');

        askBtn.classList.remove('bg-blue-50', 'text-blue-600', 'border-blue-200');
        askBtn.classList.add('bg-blue-600', 'text-white', 'border-transparent', 'shadow-md');

        runAIFetchLogic();
    } else {
        if (apiTimeout) clearTimeout(apiTimeout);

        insightPanel.classList.remove('panel-visible');
        insightPanel.classList.add('panel-hidden');

        askBtn.classList.add('bg-blue-50', 'text-blue-600', 'border-blue-200');
        askBtn.classList.remove('bg-blue-600', 'text-white', 'border-transparent', 'shadow-md');
    }
});

// --- 2. RENDER FUNCTIONS ---
function renderLoadingState() {
    contentContainer.innerHTML = `
        <div class="space-y-4 pt-2">
            <div class="flex gap-3 items-center">
                    <div class="h-8 w-8 rounded-full animate-pulse" style="background: rgba(0, 0, 0, 0.1);"></div>
                    <div class="h-4 rounded w-1/3 animate-pulse" style="background: rgba(0, 0, 0, 0.1);"></div>
            </div>
            <div class="pl-11 space-y-2">
                <div class="h-3 rounded w-full animate-pulse" style="background: rgba(0, 0, 0, 0.1);"></div>
                <div class="h-3 rounded w-5/6 animate-pulse" style="background: rgba(0, 0, 0, 0.1);"></div>
                <div class="h-3 rounded w-4/6 animate-pulse" style="background: rgba(0, 0, 0, 0.1);"></div>
            </div>
        </div>
    `;
}

function renderErrorState(errorMessage = "Connection to main application failed") {
    contentContainer.innerHTML = `
        <div class="fade-in pt-2">
            <div class="shimmer-box scanner-transparent"></div>
            <div class="shimmer-box scanner-transparent" style="height: 60px; width: 80%;"></div>
        </div>
    `;
}

function renderAIContent(textChunk) {
    if (!textChunk) return;
    contentContainer.innerHTML = `
        <div class="fade-in" style="width: 100%; max-width: 100%; overflow-wrap: break-word; word-wrap: break-word; box-sizing: border-box;">
            <p class="text-black text-sm leading-7 font-medium" style="white-space: pre-wrap; word-break: break-word; overflow-wrap: break-word; width: 100%; max-width: 100%;">${textChunk}</p>
        </div>
    `;
}

// --- 3. MIC TOGGLE LOGIC ---
micBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    if (isMuted) {
        iconMicOn.classList.add('hidden');
        iconMicOff.classList.remove('hidden');

        micBtn.classList.remove('bg-emerald-50', 'border-emerald-200', 'text-emerald-600', 'hover:bg-emerald-100');
        micBtn.classList.add('bg-red-50', 'border-red-200', 'text-red-600', 'hover:bg-red-100');

        visualizer.classList.remove('mic-active');
        visualizer.classList.add('mic-muted');
    } else {
        iconMicOn.classList.remove('hidden');
        iconMicOff.classList.add('hidden');

        micBtn.classList.add('bg-emerald-50', 'border-emerald-200', 'text-emerald-600', 'hover:bg-emerald-100');
        micBtn.classList.remove('bg-red-50', 'border-red-200', 'text-red-600', 'hover:bg-red-100');

        visualizer.classList.add('mic-active');
        visualizer.classList.remove('mic-muted');
    }
});

// --- Chat Functions ---
function handleSendMessage() {
    const message = chatInput.value.trim();
    if (message) {
        chatInput.value = '';
        runAIFetchLogic(message);
    }
}

sendBtn.addEventListener('click', handleSendMessage);
chatInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') handleSendMessage();
});

// --- Resize Observer ---
if (window.electronAPI) {
    const FIXED_WIDTH = 520;
    const observer = new ResizeObserver(() => {
        const height = document.body.offsetHeight;
        window.electronAPI.send('resize-detachable-window', { width: FIXED_WIDTH, height });
    });
    observer.observe(document.body);
}
