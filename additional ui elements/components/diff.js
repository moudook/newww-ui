
const leftPane = document.getElementById('leftPane');
const rightPane = document.getElementById('rightPane');
const loader = document.getElementById('loader');
const errorOverlay = document.getElementById('errorOverlay');
const retryBtn = document.getElementById('retryBtn');
const errorMessage = document.getElementById('errorMessage');
const fileNameEl = document.getElementById('fileName');
const currentPairEl = document.getElementById('currentPair');
const totalPairsEl = document.getElementById('totalPairs');
const progressFill = document.getElementById('progressFill'); // New visual progress

// State for multiple diff pairs
let diffPairs = [];
let currentPairIndex = 0;
let results = [];

// Current pair content
let leftText = "";
let rightText = "";

// --- 2. LCS Diff Algorithm (Unchanged) ---
function computeDiff(original, modified) {
    const lines1 = original.split('\n');
    const lines2 = modified.split('\n');
    const n = lines1.length, m = lines2.length;
    const dp = Array(n + 1).fill(0).map(() => Array(m + 1).fill(0));

    for (let i = 1; i <= n; i++) {
        for (let j = 1; j <= m; j++) {
            if (lines1[i - 1] === lines2[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
            else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
    }

    let i = n, j = m;
    const leftRes = [], rightRes = [];

    while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && lines1[i - 1] === lines2[j - 1]) {
            leftRes.unshift({ type: 'normal', content: lines1[i - 1], lineNum: i });
            rightRes.unshift({ type: 'normal', content: lines2[j - 1], lineNum: j });
            i--; j--;
        } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
            leftRes.unshift({ type: 'spacer', content: '', lineNum: '' });
            rightRes.unshift({ type: 'addition', content: lines2[j - 1], lineNum: j });
            j--;
        } else {
            leftRes.unshift({ type: 'deletion', content: lines1[i - 1], lineNum: i });
            rightRes.unshift({ type: 'spacer', content: '', lineNum: '' });
            i--;
        }
    }
    return { left: leftRes, right: rightRes };
}

// --- 3. Render Logic ---
function renderRow(item) {
    const row = document.createElement('div');
    row.className = `code-row ${item.type}`;

    const num = document.createElement('div');
    num.className = 'line-num';
    num.textContent = item.lineNum;

    const content = document.createElement('div');
    content.className = 'line-content';
    content.contentEditable = item.type !== 'spacer';
    content.spellcheck = false;
    content.innerText = item.content;

    content.addEventListener('input', debounce(updateData, 500));

    row.appendChild(num);
    row.appendChild(content);
    return row;
}

function render() {
    const scrollTop = leftPane.scrollTop;
    const { left, right } = computeDiff(leftText, rightText);

    leftPane.innerHTML = '';
    rightPane.innerHTML = '';

    left.forEach(item => leftPane.appendChild(renderRow(item)));
    right.forEach(item => rightPane.appendChild(renderRow(item)));

    leftPane.scrollTop = scrollTop;
    rightPane.scrollTop = scrollTop;
}

// --- 4. Handlers ---
function updateData() {
    const extract = (pane) => {
        return Array.from(pane.querySelectorAll('.code-row'))
            .filter(r => !r.classList.contains('spacer'))
            .map(r => r.querySelector('.line-content').innerText)
            .join('\n');
    };
    leftText = extract(leftPane);
    rightText = extract(rightPane);

    // Save changes to the current pair state so they aren't lost
    if (diffPairs[currentPairIndex]) {
        diffPairs[currentPairIndex].left = leftText;
        diffPairs[currentPairIndex].right = rightText;
    }

    // render(); // Removed to prevent focus loss while typing
}

function debounce(func, wait) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

function handleAction(type) {
    // Capture any pending edits immediately
    updateData();

    const card = document.getElementById('mainCard');
    // Subtle aesthetic border flash
    const color = type === 'accept' ? 'var(--add-border)' : 'var(--del-border)';

    card.style.transition = "box-shadow 0.2s, border-color 0.2s";
    card.style.borderColor = color;
    card.style.boxShadow = `0 0 0 4px ${type === 'accept' ? '#D1FAE5' : '#FEE2E2'}`;

    results.push({
        index: currentPairIndex,
        action: type,
        pair: diffPairs[currentPairIndex]
    });

    setTimeout(() => {
        // Reset styles
        card.style.borderColor = 'var(--border-focus)';
        card.style.boxShadow = "0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01)";

        if (currentPairIndex < diffPairs.length - 1) {
            currentPairIndex++;
            loadCurrentPair();
        } else {
            finishAndClose();
        }
    }, 300);
}

function loadCurrentPair() {
    if (diffPairs.length === 0) return;

    const pair = diffPairs[currentPairIndex];
    leftText = pair.left || pair.leftText || pair.original || '';
    rightText = pair.right || pair.rightText || pair.modified || '';

    fileNameEl.textContent = pair.fileName || pair.file || `Change ${currentPairIndex + 1}`;
    currentPairEl.textContent = currentPairIndex + 1;
    totalPairsEl.textContent = diffPairs.length;

    // Visual Progress Bar Update
    const percentage = ((currentPairIndex + 1) / diffPairs.length) * 100;
    progressFill.style.width = `${percentage}%`;

    render();
}

function finishAndClose() {
    if (window.electronAPI) {
        window.electronAPI.send('diff-results', results);
        window.electronAPI.send('show-main-window');
        window.electronAPI.send('close-diff-window');
    }
    console.log('All pairs processed:', results);
}

// --- 5. Sync Scroll ---
let isSyncingLeft = false;
let isSyncingRight = false;

leftPane.addEventListener('scroll', function () {
    if (!isSyncingLeft) {
        isSyncingRight = true;
        rightPane.scrollTop = this.scrollTop;
    }
    isSyncingLeft = false;
});

rightPane.addEventListener('scroll', function () {
    if (!isSyncingRight) {
        isSyncingLeft = true;
        leftPane.scrollTop = this.scrollTop;
    }
    isSyncingRight = false;
});

// --- API & Init ---
async function fetchDiffData() {
    loader.style.display = 'flex';
    errorOverlay.style.display = 'none';
    leftPane.innerHTML = rightPane.innerHTML = '';

    const timeoutMs = 10000;
    let didTimeout = false;

    try {
        let timer;
        const abortController = new AbortController();

        timer = setTimeout(() => {
            didTimeout = true;
            abortController.abort();
        }, timeoutMs);

        let result;
        if (window.electronAPI && typeof window.electronAPI.invoke === 'function') {
            result = await Promise.race([
                window.electronAPI.invoke('get-diff-pairs'),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), timeoutMs))
            ]);
        } else {
            const res = await fetch('/api/diff', { signal: abortController.signal });
            if (!res.ok) throw new Error(`Fetch error: ${res.statusText}`);
            result = await res.json();
        }

        if (!result) throw new Error('Empty response');

        if (Array.isArray(result)) {
            diffPairs = result;
        } else if (result.pairs && Array.isArray(result.pairs)) {
            diffPairs = result.pairs;
        } else {
            diffPairs = [{
                left: result.left || result.leftText || result.leftContent || '',
                right: result.right || result.rightText || result.rightContent || '',
                fileName: result.fileName || result.file || 'review_changes.js'
            }];
        }

        currentPairIndex = 0;
        results = [];
        loadCurrentPair();

    } catch (err) {
        console.error('Error fetching diff data:', err);
        if (didTimeout || err.name === 'AbortError' || err.message === 'Timeout') {
            showError("Request timed out.");
        } else {
            showError("Unable to connect to the API.");
        }
    } finally {
        loader.style.display = 'none';
    }
}

function showError(msg) {
    errorOverlay.innerHTML = `
        <div style="width: 80%; max-width: 600px; display: flex; flex-direction: column; align-items: center; gap: 16px; cursor: pointer;" onclick="fetchDiffData()">
            <div class="shimmer-box scanner-transparent" style="height: 120px; width: 100%;"></div>
            <div class="shimmer-box scanner-transparent" style="height: 40px; width: 60%;"></div>
            <div class="shimmer-box scanner-transparent" style="height: 20px; width: 40%;"></div>
        </div>
    `;
    errorOverlay.style.display = 'flex';
}

if (retryBtn) {
    retryBtn.addEventListener('click', () => {
        fetchDiffData();
    });
}

function init() {
    // Window controls logic removed as requested
    fetchDiffData();
}

init();

// Expose handleAction to global scope for HTML onclick attributes
window.handleAction = handleAction;