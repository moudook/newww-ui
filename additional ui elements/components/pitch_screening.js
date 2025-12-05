// --- components/pitch_screening.js ---

const inputField = document.getElementById('questionInput');
const questionList = document.getElementById('questionList');
const scrollContainer = document.getElementById('scrollContainer');
const submitBtn = document.getElementById('submitBtn');
const inputWrapper = document.getElementById('inputWrapper');
const emptyState = document.getElementById('emptyState');

let questionCount = 0;

// CHANGED: Only Green and Blue for the glow effect
const glowColors = ['#22c55e', '#3b82f6'];

function getRandomGlow() {
    return glowColors[Math.floor(Math.random() * glowColors.length)];
}

// Ensure initial focus
window.addEventListener('load', () => {
    inputField.focus();
});

// Event Listeners for Input
inputField.addEventListener('keypress', (e) => {
    inputWrapper.classList.remove('input-error');
    if (e.key === 'Enter') handleSubmission();
});

// Focus input when clicking anywhere on the wrapper
inputWrapper.addEventListener('click', (e) => {
    // Prevent focus if clicking the submit button (let its own handler work)
    if (e.target.closest('#submitBtn')) return;
    inputField.focus();
});

submitBtn.setAttribute('role', 'button');
submitBtn.setAttribute('tabindex', '0');
submitBtn.addEventListener('click', handleSubmission);
submitBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSubmission();
    }
});

function handleSubmission() {
    const text = inputField.value.trim();
    if (text === "") return;

    if (isDuplicate(text)) {
        triggerInputError();
        return;
    }

    if (emptyState.style.display !== 'none') {
        emptyState.style.display = 'none';
    }

    addQuestion(text);
    inputField.value = "";
}

function addQuestion(text) {
    questionCount++;

    const newCard = document.createElement('div');
    newCard.classList.add('question-card');
    newCard.style.setProperty('--glow-color', getRandomGlow());

    const cardInner = document.createElement('div');
    cardInner.className = 'card-inner';

    const textGroup = document.createElement('div');
    textGroup.className = 'text-group';

    const label = document.createElement('span');
    label.className = 'q-label';
    label.textContent = `Question ${questionCount.toString().padStart(2, '0')}`;

    const textSpan = document.createElement('span');
    textSpan.className = 'q-text';
    textSpan.contentEditable = "true";
    textSpan.spellcheck = false;
    textSpan.textContent = text;

    // Handle pasting plain text only
    textSpan.addEventListener('paste', function (e) {
        e.preventDefault();
        const text = (e.clipboardData || window.clipboardData).getData('text');
        document.execCommand('insertText', false, text);
    });

    textGroup.appendChild(label);
    textGroup.appendChild(textSpan);

    const actionBtn = document.createElement('div');
    actionBtn.className = 'action-btn';
    actionBtn.title = 'Delete';
    actionBtn.setAttribute('role', 'button');
    actionBtn.setAttribute('tabindex', '0');
    actionBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`;

    cardInner.appendChild(textGroup);
    cardInner.appendChild(actionBtn);
    newCard.appendChild(cardInner);

    // Delete functionality
    const deleteCard = () => {
        newCard.style.transform = 'scale(0.95)';
        newCard.style.opacity = '0';
        setTimeout(() => {
            newCard.remove();
            renumberCards();
            if (document.querySelectorAll('.question-card').length === 0) {
                emptyState.style.display = 'block';
            }
            // Trigger scroll update
            scrollContainer.dispatchEvent(new Event('scroll'));
            // Update focus or index
            currentCardIndex = getCurrentVisibleCard();
            inputField.focus();
        }, 200);
    };

    actionBtn.addEventListener('click', deleteCard);
    actionBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            deleteCard();
        }
    });

    // Edit functionality checks
    let originalText = text;
    textSpan.addEventListener('focus', () => originalText = textSpan.textContent.trim());
    textSpan.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); textSpan.blur(); } });
    textSpan.addEventListener('blur', () => {
        const newText = textSpan.textContent.trim();
        if (newText === "" || (newText.toLowerCase() !== originalText.toLowerCase() && isDuplicate(newText, textSpan))) {
            textSpan.textContent = originalText;
            if (newText !== "" && newText !== originalText) {
                newCard.style.animation = 'none';
                newCard.offsetHeight; // trigger reflow
                newCard.style.animation = 'shake 0.4s';
            }
            return;
        }
        originalText = newText;
    });

    questionList.appendChild(newCard);

    // Scroll to the bottom when new item is added
    // We use requestAnimationFrame to ensure the DOM has updated
    requestAnimationFrame(() => {
        scrollContainer.scrollTo({ top: scrollContainer.scrollHeight });
    });
}

function isDuplicate(textToCheck, excludeElement = null) {
    const allTexts = document.querySelectorAll('.q-text');
    const lowerCheck = textToCheck.toLowerCase();
    for (let span of allTexts) {
        if (span === excludeElement) continue;
        if (span.textContent.trim().toLowerCase() === lowerCheck) {
            return true;
        }
    }
    return false;
}

function renumberCards() {
    const labels = document.querySelectorAll('.q-label');
    let count = 0;
    labels.forEach(label => {
        count++;
        label.textContent = `Question ${count.toString().padStart(2, '0')}`;
    });
    questionCount = count;
}

function triggerInputError() {
    inputWrapper.classList.add('input-error');
    setTimeout(() => inputWrapper.classList.remove('input-error'), 400);
}

// ============================================
// SCROLL FEATURE & PROGRESS BAR
// ============================================

// Update scroll progress indicator


// Initialize scroll progress when the page loads
document.addEventListener('DOMContentLoaded', function () {
    const event = new Event('scroll');
    scrollContainer.dispatchEvent(event);
});

// ===== KEYBOARD NAVIGATION FOR SCROLLING BETWEEN CARDS =====
let currentCardIndex = -1; // Track which card is currently in focus

// Function to scroll to a specific card
function scrollToCard(index) {
    const cards = document.querySelectorAll('.question-card');
    if (cards.length === 0) return;

    // Clamp index to valid range
    index = Math.max(0, Math.min(index, cards.length - 1));
    currentCardIndex = index;

    const targetCard = cards[index];
    const cardTop = targetCard.offsetTop;
    const containerHeight = scrollContainer.clientHeight;
    const cardHeight = targetCard.offsetHeight;

    // Center the card in the viewport
    const scrollPosition = cardTop - (containerHeight / 2) + (cardHeight / 2);

    scrollContainer.scrollTo({
        top: scrollPosition,
        behavior: 'smooth'
    });
}

// Function to find which card is currently most visible
function getCurrentVisibleCard() {
    const cards = document.querySelectorAll('.question-card');
    if (cards.length === 0) return -1;

    const scrollTop = scrollContainer.scrollTop;
    const containerHeight = scrollContainer.clientHeight;
    const viewportCenter = scrollTop + (containerHeight / 2);

    let closestIndex = 0;
    let closestDistance = Infinity;

    cards.forEach((card, index) => {
        const cardTop = card.offsetTop;
        const cardHeight = card.offsetHeight;
        const cardCenter = cardTop + (cardHeight / 2);
        const distance = Math.abs(cardCenter - viewportCenter);

        if (distance < closestDistance) {
            closestDistance = distance;
            closestIndex = index;
        }
    });

    return closestIndex;
}

// Keyboard navigation handler
document.addEventListener('keydown', function (e) {
    // Don't interfere if user is typing in input field or editing a card
    const activeElement = document.activeElement;
    if (activeElement === inputField ||
        (activeElement && activeElement.contentEditable === 'true')) {
        return;
    }

    const cards = document.querySelectorAll('.question-card');
    if (cards.length === 0) return;

    // Arrow Up: Scroll to previous card
    if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (currentCardIndex === -1) {
            currentCardIndex = getCurrentVisibleCard();
        }
        scrollToCard(currentCardIndex - 1);
    }

    // Arrow Down: Scroll to next card
    else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (currentCardIndex === -1) {
            currentCardIndex = getCurrentVisibleCard();
        }
        scrollToCard(currentCardIndex + 1);
    }

    // Home: Scroll to first card
    else if (e.key === 'Home') {
        e.preventDefault();
        scrollToCard(0);
    }

    // End: Scroll to last card
    else if (e.key === 'End') {
        e.preventDefault();
        scrollToCard(cards.length - 1);
    }

    // Page Up: Scroll up by one viewport
    else if (e.key === 'PageUp') {
        e.preventDefault();
        scrollContainer.scrollBy({
            top: -scrollContainer.clientHeight * 0.8,
            behavior: 'smooth'
        });
        currentCardIndex = getCurrentVisibleCard();
    }

    // Page Down: Scroll down by one viewport
    else if (e.key === 'PageDown') {
        e.preventDefault();
        scrollContainer.scrollBy({
            top: scrollContainer.clientHeight * 0.8,
            behavior: 'smooth'
        });
        currentCardIndex = getCurrentVisibleCard();
    }
});

// Update current card index when scrolling manually (Mouse Wheel)
let scrollTimeout;
scrollContainer.addEventListener('scroll', function () {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
        currentCardIndex = getCurrentVisibleCard();
    }, 150);
});