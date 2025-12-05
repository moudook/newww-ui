/**
 * Audio Service for Meeting Recording
 * Handles microphone and system audio capture and WebSocket transmission
 */

// Audio configuration
const SAMPLE_RATE = 16000;
const CHANNELS = 1;
const BITS_PER_SAMPLE = 16;
const CHUNK_SIZE = 3200; // ~100ms of audio at 16kHz mono 16-bit

// WebSocket configuration
const WS_BASE_URL = 'ws://localhost:8000/api/meetings/ws/audio';
const API_KEY = process.env.INTERNAL_API_KEY || 'your-api-key';

interface AudioState {
  isRecording: boolean;
  isMicMuted: boolean;
  meetingId: string | null;
  micStream: MediaStream | null;
  systemStream: MediaStream | null;
  micSocket: WebSocket | null;
  systemSocket: WebSocket | null;
  micProcessor: ScriptProcessorNode | AudioWorkletNode | null;
  systemProcessor: ScriptProcessorNode | AudioWorkletNode | null;
  audioContext: AudioContext | null;
}

class AudioService {
  private state: AudioState = {
    isRecording: false,
    isMicMuted: false,
    meetingId: null,
    micStream: null,
    systemStream: null,
    micSocket: null,
    systemSocket: null,
    micProcessor: null,
    systemProcessor: null,
    audioContext: null,
  };

  private onTranscript: ((data: any) => void) | null = null;
  private onError: ((error: string) => void) | null = null;
  private onStatusChange: ((status: string) => void) | null = null;

  /**
   * Set callback for transcript updates
   */
  setOnTranscript(callback: (data: any) => void) {
    this.onTranscript = callback;
  }

  /**
   * Set callback for error messages
   */
  setOnError(callback: (error: string) => void) {
    this.onError = callback;
  }

  /**
   * Set callback for status changes
   */
  setOnStatusChange(callback: (status: string) => void) {
    this.onStatusChange = callback;
  }

  /**
   * Create a new meeting and get the meeting ID
   */
  async createMeeting(): Promise<string> {
    try {
      const response = await fetch('/api/meetings/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to create meeting: ${response.statusText}`);
      }

      const data = await response.json();
      this.state.meetingId = data.meeting_id;
      return data.meeting_id;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to create meeting';
      this.onError?.(errorMsg);
      throw error;
    }
  }

  /**
   * Start recording both microphone and system audio
   */
  async startRecording(meetingId: string): Promise<void> {
    if (this.state.isRecording) {
      console.warn('Already recording');
      return;
    }

    this.state.meetingId = meetingId;
    this.onStatusChange?.('Starting recording...');

    try {
      // Create audio context
      this.state.audioContext = new AudioContext({ sampleRate: SAMPLE_RATE });

      // Get microphone stream
      await this.startMicrophoneCapture();

      // Get system audio stream (using Electron desktopCapturer)
      await this.startSystemAudioCapture();

      // Connect WebSockets
      await this.connectWebSockets();

      this.state.isRecording = true;
      this.onStatusChange?.('Recording started');
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to start recording';
      this.onError?.(errorMsg);
      await this.stopRecording();
      throw error;
    }
  }

  /**
   * Start capturing microphone audio
   */
  private async startMicrophoneCapture(): Promise<void> {
    try {
      this.state.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: SAMPLE_RATE,
          channelCount: CHANNELS,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      console.log('Microphone capture started');
    } catch (error) {
      throw new Error('Failed to access microphone: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  /**
   * Start capturing system audio using Electron desktopCapturer
   */
  private async startSystemAudioCapture(): Promise<void> {
    try {
      // Check if we're in Electron environment
      if (typeof window !== 'undefined' && window.electronAPI) {
        // Request system audio sources from Electron main process
        const sources = await window.electronAPI.invoke('get-desktop-sources');

        if (sources && sources.length > 0) {
          // Find entire screen source for system audio
          const screenSource = sources.find((s: any) =>
            s.name === 'Entire Screen' || s.name === 'Screen 1' || s.id.startsWith('screen:')
          );

          if (screenSource) {
            this.state.systemStream = await navigator.mediaDevices.getUserMedia({
              audio: {
                // @ts-ignore - Electron specific
                mandatory: {
                  chromeMediaSource: 'desktop',
                },
              },
              video: {
                // @ts-ignore - Electron specific
                mandatory: {
                  chromeMediaSource: 'desktop',
                  chromeMediaSourceId: screenSource.id,
                },
              },
            } as any);

            // Remove video tracks, we only want audio
            this.state.systemStream.getVideoTracks().forEach(track => track.stop());

            console.log('System audio capture started');
            return;
          }
        }
      }

      // Fallback: try to get display media for system audio (web API)
      this.state.systemStream = await navigator.mediaDevices.getDisplayMedia({
        audio: true,
        video: true,
      });

      // Remove video track
      this.state.systemStream.getVideoTracks().forEach(track => track.stop());

      console.log('System audio capture started (web fallback)');
    } catch (error) {
      console.warn('System audio capture not available:', error);
      // System audio is optional, don't throw error
      this.onStatusChange?.('System audio unavailable, using microphone only');
    }
  }

  /**
   * Connect to WebSocket endpoints for audio streaming
   */
  private async connectWebSockets(): Promise<void> {
    const meetingId = this.state.meetingId;
    if (!meetingId) throw new Error('No meeting ID');

    // Connect microphone WebSocket
    if (this.state.micStream) {
      this.state.micSocket = await this.createWebSocket(
        `${WS_BASE_URL}/mic/${meetingId}`,
        'mic'
      );
      this.setupAudioProcessor(this.state.micStream, this.state.micSocket, 'mic');
    }

    // Connect system audio WebSocket
    if (this.state.systemStream) {
      this.state.systemSocket = await this.createWebSocket(
        `${WS_BASE_URL}/system/${meetingId}`,
        'system'
      );
      this.setupAudioProcessor(this.state.systemStream, this.state.systemSocket, 'system');
    }
  }

  /**
   * Create and authenticate a WebSocket connection
   */
  private createWebSocket(url: string, type: string): Promise<WebSocket> {
    return new Promise((resolve, reject) => {
      const socket = new WebSocket(url);
      let handshakeComplete = false;

      socket.onopen = () => {
        console.log(`${type} WebSocket connected`);
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === 'handshake_required') {
            // Send API key for authentication
            socket.send(JSON.stringify({ x_api_key: API_KEY }));
          } else if (data.type === 'handshake_ok') {
            handshakeComplete = true;
            console.log(`${type} WebSocket authenticated`);
            resolve(socket);
          } else if (data.type === 'transcript') {
            this.onTranscript?.(data);
          } else if (data.type === 'error') {
            console.error(`${type} WebSocket error:`, data.msg);
            this.onError?.(data.msg);
          }
        } catch (e) {
          console.error('Failed to parse WebSocket message:', e);
        }
      };

      socket.onerror = (error) => {
        console.error(`${type} WebSocket error:`, error);
        if (!handshakeComplete) {
          reject(new Error(`${type} WebSocket connection failed`));
        }
      };

      socket.onclose = () => {
        console.log(`${type} WebSocket closed`);
      };

      // Timeout for handshake
      setTimeout(() => {
        if (!handshakeComplete) {
          socket.close();
          reject(new Error(`${type} WebSocket handshake timeout`));
        }
      }, 10000);
    });
  }

  /**
   * Setup audio processor to convert audio and send to WebSocket
   */
  private setupAudioProcessor(stream: MediaStream, socket: WebSocket, type: string) {
    if (!this.state.audioContext) return;

    const source = this.state.audioContext.createMediaStreamSource(stream);

    // Use ScriptProcessorNode (deprecated but widely supported)
    const processor = this.state.audioContext.createScriptProcessor(4096, 1, 1);

    processor.onaudioprocess = (event) => {
      // Skip if muted (only for mic)
      if (type === 'mic' && this.state.isMicMuted) return;

      // Skip if socket not ready
      if (socket.readyState !== WebSocket.OPEN) return;

      const inputData = event.inputBuffer.getChannelData(0);

      // Convert Float32 to Int16 PCM
      const pcmData = this.float32ToInt16(inputData);

      // Send as binary
      socket.send(pcmData.buffer);
    };

    source.connect(processor);
    processor.connect(this.state.audioContext.destination);

    if (type === 'mic') {
      this.state.micProcessor = processor;
    } else {
      this.state.systemProcessor = processor;
    }
  }

  /**
   * Convert Float32Array audio data to Int16 PCM
   */
  private float32ToInt16(float32Array: Float32Array): Int16Array {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      // Clamp value between -1 and 1
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      // Convert to 16-bit integer
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return int16Array;
  }

  /**
   * Toggle microphone mute state
   */
  toggleMicMute(): boolean {
    this.state.isMicMuted = !this.state.isMicMuted;
    console.log(`Microphone ${this.state.isMicMuted ? 'muted' : 'unmuted'}`);
    return this.state.isMicMuted;
  }

  /**
   * Get current mute state
   */
  isMuted(): boolean {
    return this.state.isMicMuted;
  }

  /**
   * Stop recording and cleanup
   */
  async stopRecording(): Promise<string | null> {
    this.onStatusChange?.('Stopping recording...');

    // Close WebSockets
    if (this.state.micSocket) {
      this.state.micSocket.close();
      this.state.micSocket = null;
    }
    if (this.state.systemSocket) {
      this.state.systemSocket.close();
      this.state.systemSocket = null;
    }

    // Disconnect processors
    if (this.state.micProcessor) {
      this.state.micProcessor.disconnect();
      this.state.micProcessor = null;
    }
    if (this.state.systemProcessor) {
      this.state.systemProcessor.disconnect();
      this.state.systemProcessor = null;
    }

    // Stop streams
    if (this.state.micStream) {
      this.state.micStream.getTracks().forEach(track => track.stop());
      this.state.micStream = null;
    }
    if (this.state.systemStream) {
      this.state.systemStream.getTracks().forEach(track => track.stop());
      this.state.systemStream = null;
    }

    // Close audio context
    if (this.state.audioContext) {
      await this.state.audioContext.close();
      this.state.audioContext = null;
    }

    const meetingId = this.state.meetingId;
    this.state.isRecording = false;
    this.state.meetingId = null;

    this.onStatusChange?.('Recording stopped');

    return meetingId;
  }

  /**
   * Check if currently recording
   */
  isRecording(): boolean {
    return this.state.isRecording;
  }

  /**
   * Get current meeting ID
   */
  getMeetingId(): string | null {
    return this.state.meetingId;
  }
}

// Export singleton instance
export const audioService = new AudioService();
export default audioService;
