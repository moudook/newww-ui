
// --- CONSTANTS ---
const BADGE_COLORS = ['yellow', 'blue', 'green', 'red', 'gray'];

const ICONS = {
    outline: '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="8"></line><polyline points="9 11 12 8 15 11"></polyline>',
    filled: '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />'
};

const PREFERENCE_PAGES = [
    // 1. Domain Focus (Badges)
    {
        id: 'domain-focus',
        type: 'badges',
        title: 'Domain Focus',
        description: 'Select the primary domains you invest in.',
        allowCustom: true,
        options: [
            { id: 'fintech', text: 'Fintech' },
            { id: 'healthtech', text: 'Healthtech' },
            { id: 'proptech', text: 'Proptech' },
            { id: 'climate', text: 'Climate / Energy' },
            { id: 'logistics', text: 'Supply Chain' },
            { id: 'consumer', text: 'Consumer' },
            { id: 'enterprise', text: 'Enterprise IT' }
        ]
    },
    // 2. Sector Boundaries (CHANGED TO TAGS)
    // User requested this to work with Enter key (Tags)
    {
        id: 'sector-boundaries',
        type: 'tags',
        title: 'Sector Boundaries',
        description: 'Define the hard boundaries or sectors the fund considers inevitable. Press Enter to add.',
        placeholder: 'Type a sector and press Enter...'
    },
    // 3. Sub-sector Filters (Tags)
    {
        id: 'sub-sector-filters',
        type: 'tags',
        title: 'Sub-sector Filters',
        description: 'Add specific themes inside the domain the fund prioritizes.',
        placeholder: 'Type a theme (e.g. Generative AI) and press Enter...'
    },
    // 4. Business Model Type
    {
        id: 'business-model',
        type: 'badges',
        title: 'Business Model Type',
        allowCustom: true,
        options: [
            { id: 'b2b', text: 'B2B' },
            { id: 'b2c', text: 'B2C' },
            { id: 'd2c', text: 'D2C' },
            { id: 'marketplace', text: 'Marketplace' },
            { id: 'saas', text: 'SaaS' },
            { id: 'infra', text: 'Infra' },
            { id: 'deep-tech', text: 'Deep-tech' }
        ]
    },
    // 5. Stage Mandate
    {
        id: 'stage-mandate',
        type: 'badges',
        title: 'Stage Mandate',
        allowCustom: true,
        options: [
            { id: 'pre-seed', text: 'Pre-seed' },
            { id: 'seed', text: 'Seed' },
            { id: 'series-a', text: 'Series A' },
            { id: 'series-b', text: 'Series B' },
            { id: 'growth', text: 'Growth' }
        ]
    },
    // 6. Traction Threshold (Remains Text as it is Key:Value specific)
    {
        id: 'traction-threshold',
        type: 'text',
        title: 'Traction Threshold',
        description: 'Define benchmarks for revenue, users, and retention.',
        fields: [
            { id: 'revenue-floor', type: 'text', label: 'Revenue Floor', placeholder: 'e.g. $10k MRR' },
            { id: 'user-counts', type: 'text', label: 'User Counts', placeholder: 'e.g. 10k MAU' },
            { id: 'retention-benchmarks', type: 'text', label: 'Retention Benchmarks', placeholder: 'e.g. >60% Annual Retention' }
        ]
    },
    // 7. Check Size Range
    {
        id: 'check-size',
        type: 'badges',
        title: 'Check Size Range',
        allowCustom: true,
        options: [
            { id: 'under-100k', text: '< $100K' },
            { id: '100k-500k', text: '$100K - $500K' },
            { id: '500k-1m', text: '$500K - $1M' },
            { id: 'over-5m', text: '> $5M' }
        ]
    },
    // 8. Ownership Target
    {
        id: 'ownership-target',
        type: 'badges',
        title: 'Ownership Target',
        allowCustom: true,
        options: [
            { id: 'under-5', text: '< 5%' },
            { id: '5-10', text: '5% - 10%' },
            { id: '10-15', text: '10% - 15%' },
            { id: 'over-20', text: '> 20%' }
        ]
    },
    // 9. Geographic Scope
    {
        id: 'geographic-scope',
        type: 'badges',
        title: 'Geographic Scope',
        allowCustom: true,
        options: [
            { id: 'north-america', text: 'North America' },
            { id: 'europe', text: 'Europe' },
            { id: 'asia', text: 'Asia' },
            { id: 'latam', text: 'LatAm' },
            { id: 'global', text: 'Global' }
        ]
    },
    // 10. Regulatory Tolerance (CHANGED TO TAGS)
    // User requested list functionality here
    {
        id: 'regulatory-tolerance',
        type: 'tags',
        title: 'Regulatory Tolerance',
        description: 'List industries the fund won’t touch due to compliance. Press Enter to add each barrier.',
        placeholder: 'Type a barrier (e.g. Gambling) and press Enter...'
    },
    // 11. Margin Profile Preference
    {
        id: 'margin-profile',
        type: 'badges',
        title: 'Margin Profile Preference',
        allowCustom: true,
        options: [
            { id: 'high-margin-sw', text: 'High-margin Software' },
            { id: 'tech-enabled', text: 'Tech-enabled Services' },
            { id: 'low-margin-ops', text: 'Low-margin Ops' }
        ]
    },
    // 12. Capital Intensity Tolerance
    {
        id: 'capital-intensity',
        type: 'badges',
        title: 'Capital Intensity Tolerance',
        allowCustom: true,
        options: [
            { id: 'software-only', text: 'Software Only' },
            { id: 'light-hardware', text: 'Light Hardware' },
            { id: 'heavy-capex', text: 'Heavy Capex' },
            { id: 'logistics', text: 'Logistics/Mfg' }
        ]
    },
    // 13. Time-to-market Preference
    {
        id: 'time-to-market',
        type: 'badges',
        title: 'Time-to-market Preference',
        allowCustom: true,
        options: [
            { id: 'immediate', text: 'Immediate Monetization' },
            { id: 'short-rd', text: 'Short R&D (<1 yr)' },
            { id: 'long-rd', text: 'Long R&D (>3 yrs)' }
        ]
    },
    // 14. Competitive Structure Preference
    {
        id: 'competitive-structure',
        type: 'badges',
        title: 'Competitive Structure',
        allowCustom: true,
        options: [
            { id: 'fragmented', text: 'Fragmented Markets' },
            { id: 'winner-take-all', text: 'Winner-take-all' },
            { id: 'consolidated', text: 'Consolidated' }
        ]
    },
    // 15. Distribution Bias
    {
        id: 'distribution-bias',
        type: 'badges',
        title: 'Distribution Bias',
        allowCustom: true,
        options: [
            { id: 'plg', text: 'Product-Led (PLG)' },
            { id: 'sales-led', text: 'Enterprise Sales' },
            { id: 'channel', text: 'Channel-driven' },
            { id: 'viral', text: 'Consumer Virality' }
        ]
    },
    // 16. Founder-Market Fit (Text Area - Narrative)
    {
        id: 'founder-market-fit',
        type: 'text',
        title: 'Founder-Market Fit',
        description: 'Requirements for domain expertise, technical depth, or repeat founder bias.',
        fields: [
            { id: 'founder-fit-notes', type: 'textarea', label: 'Founder Requirements', placeholder: 'e.g. Technical founder is mandatory...' }
        ]
    },
    // 17. Team Composition (Text Area - Narrative)
    {
        id: 'team-composition',
        type: 'text',
        title: 'Team Composition',
        description: 'Requirements regarding engineering strength, GTM capability, etc.',
        fields: [
            { id: 'team-notes', type: 'textarea', label: 'Team Structure', placeholder: 'e.g. Must have a complete C-suite...' }
        ]
    },
    // 18. Defensibility Bias
    {
        id: 'defensibility-bias',
        type: 'badges',
        title: 'Defensibility Bias',
        allowCustom: true,
        options: [
            { id: 'network-effects', text: 'Network Effects' },
            { id: 'data-moats', text: 'Data Moats' },
            { id: 'workflow-lockin', text: 'Workflow Lock-in' },
            { id: 'ip-heavy', text: 'IP-Heavy' }
        ]
    },
    // 19. Exit Horizon Preference
    {
        id: 'exit-horizon',
        type: 'badges',
        title: 'Exit Horizon Preference',
        allowCustom: true,
        options: [
            { id: 'ma-path', text: 'Strong M&A Path' },
            { id: 'ipo-path', text: 'IPO-Oriented' },
            { id: 'secondary', text: 'Secondary Liquidity' }
        ]
    },
    // 20. Portfolio Construction (CHANGED TO TAGS)
    {
        id: 'portfolio-construction',
        type: 'tags',
        title: 'Portfolio Construction',
        description: 'Add constraints regarding exposure or risk balance.',
        placeholder: 'Type a constraint (e.g. Max 10% Crypto) and press Enter...'
    },
    // 21. Fund Thesis Alignment (Text Area - Narrative)
    {
        id: 'fund-thesis',
        type: 'text',
        title: 'Fund Thesis Alignment',
        description: 'Thematic focus areas that guide partner-level conviction.',
        fields: [
            { id: 'thesis-notes', type: 'textarea', label: 'Core Thesis', placeholder: 'Describe the core philosophy...' }
        ]
    },
    // 22. Tech Stack
    {
        id: 'tech-stack',
        type: 'badges',
        title: 'Technology Stack Comfort',
        allowCustom: true,
        options: [
            { id: 'ml-ai', text: 'ML / AI' },
            { id: 'blockchain', text: 'Web3 / Blockchain' },
            { id: 'cloud-native', text: 'Cloud Native' }
        ]
    },
    // 23. Revenue Model
    {
        id: 'revenue-model',
        type: 'badges',
        title: 'Revenue Model Preference',
        allowCustom: true,
        options: [
            { id: 'subscription', text: 'Subscription' },
            { id: 'usage-based', text: 'Usage-based' },
            { id: 'transaction', text: 'Transaction' }
        ]
    },
    // 24. Customer Segment
    {
        id: 'customer-segment',
        type: 'badges',
        title: 'Customer Segment Focus',
        allowCustom: true,
        options: [
            { id: 'smb', text: 'SMB' },
            { id: 'mid-market', text: 'Mid-Market' },
            { id: 'enterprise', text: 'Enterprise' },
            { id: 'prosumer', text: 'Prosumer' }
        ]
    },
    // 25. Go-to-Market
    {
        id: 'gtm-model',
        type: 'badges',
        title: 'Go-to-Market Model',
        allowCustom: true,
        options: [
            { id: 'outbound', text: 'Outbound Heavy' },
            { id: 'inbound', text: 'Inbound / Organic' },
            { id: 'channel', text: 'Channel / Partner' }
        ]
    },
    // 26. Risk & Cyclicality (Text Inputs - Multiple Fields)
    {
        id: 'risk-cyclicality',
        type: 'text',
        title: 'Risk & Cyclicality',
        description: 'Willingness to underwrite risks and stance on cyclical industries.',
        fields: [
            { id: 'risk-appetite', type: 'textarea', label: 'Risk Appetite', placeholder: 'Technical, market, or regulatory risks you accept...' },
            { id: 'cyclicality', type: 'text', label: 'Cyclicality Preference', placeholder: 'e.g. Avoid macro-exposed industries...' }
        ]
    },
    // 27. Cultural Fit (Text Area - Narrative)
    {
        id: 'cultural-fit',
        type: 'text',
        title: 'Cultural Fit',
        description: 'Founder behavior, transparency, and communication style.',
        fields: [
            { id: 'culture-notes', type: 'textarea', label: 'Cultural Expectations', placeholder: 'Describe the ideal founder persona...' }
        ]
    }
];

// --- STATE ---
let currentPageIndex = 0;
const userSelections = {};

// --- UTILS ---
function getNextColor(excludeColor) {
    const available = excludeColor
        ? BADGE_COLORS.filter(c => c !== excludeColor)
        : BADGE_COLORS;
    return available[Math.floor(Math.random() * available.length)];
}

// --- MAIN INITIALIZATION ---
function initializePage() {
    const currentPage = PREFERENCE_PAGES[currentPageIndex];

    // Update Header & Progress
    document.getElementById('page-subtitle').textContent = currentPage.title;
    document.getElementById('progress-bar').style.width = `${((currentPageIndex + 1) / PREFERENCE_PAGES.length) * 100}%`;

    const container = document.getElementById('content-container');
    container.innerHTML = '';

    const fragment = document.createDocumentFragment();

    if (currentPage.type === 'badges') {
        renderBadgePage(fragment, currentPage);
    } else if (currentPage.type === 'tags') {
        renderTagPage(fragment, currentPage);
    } else if (currentPage.type === 'text') {
        renderTextPage(fragment, currentPage);
    }

    container.appendChild(fragment);
    updateNavigationButtons();

    // Auto-focus input for smoother UX on tag/text pages
    const inputs = container.querySelectorAll('input, textarea');
    if (inputs.length > 0) inputs[0].focus();
}

// --- RENDERERS ---

function renderBadgePage(parent, page) {
    const badgeContainer = document.createElement('div');
    badgeContainer.className = 'container';

    const savedSelections = userSelections[page.id] || [];
    const standardIds = new Set(page.options.map(opt => opt.id));

    if (page.allowCustom) {
        const customValues = savedSelections.filter(id => !standardIds.has(id));
        customValues.forEach(val => {
            createCustomBadge(badgeContainer, val, true);
        });
        createCustomBadge(badgeContainer, '', false);
    }

    let lastColor = null;
    const savedStandardSet = new Set(savedSelections);

    page.options.forEach(option => {
        const color = getNextColor(lastColor);
        lastColor = color;

        const badge = document.createElement('div');
        badge.className = `badge ${color} standard-badge`;
        badge.setAttribute('data-id', option.id);
        badge.setAttribute('data-color', color);

        if (savedStandardSet.has(option.id)) {
            badge.classList.add('is-filled');
            badge.innerHTML = `<svg viewBox="0 0 24 24">${ICONS.filled}</svg><span>${option.text}</span>`;
        } else {
            badge.innerHTML = `<svg viewBox="0 0 24 24">${ICONS.outline}</svg><span>${option.text}</span>`;
        }

        badge.onclick = () => toggleStandardSelection(badge);
        badgeContainer.appendChild(badge);
    });

    parent.appendChild(badgeContainer);
}

function createCustomBadge(container, value = '', isSelected = false) {
    const randomColor = getNextColor();

    const customBadge = document.createElement('div');
    customBadge.className = `badge ${randomColor} custom-badge-wrapper`;
    customBadge.setAttribute('data-is-custom', 'true');

    if (isSelected) customBadge.classList.add('is-filled');

    customBadge.innerHTML = `
    <svg viewBox="0 0 24 24">${isSelected ? ICONS.filled : ICONS.outline}</svg>
    <input type="text" class="badge-input" placeholder="Custom" value="${value}" />
    `;

    const input = customBadge.querySelector('input');
    const svg = customBadge.querySelector('svg');

    input.style.width = Math.max(80, input.value.length * 9) + 'px';

    customBadge.onclick = (e) => {
        const hasText = input.value.trim().length > 0;
        if (!hasText) {
            input.focus();
        } else {
            if (customBadge.classList.contains('is-filled')) {
                customBadge.classList.remove('is-filled');
                svg.innerHTML = ICONS.outline;
            } else {
                customBadge.classList.add('is-filled');
                svg.innerHTML = ICONS.filled;
            }
        }
    };

    input.onclick = (e) => { e.stopPropagation(); };

    input.addEventListener('input', () => {
        input.style.width = Math.max(80, input.value.length * 9) + 'px';
        const val = input.value.trim();
        const hasText = val.length > 0;

        if (hasText && !customBadge.classList.contains('is-filled') && !customBadge.dataset.wasUnchecked) {
            customBadge.classList.add('is-filled');
            svg.innerHTML = ICONS.filled;
        } else if (!hasText) {
            customBadge.classList.remove('is-filled');
            svg.innerHTML = ICONS.outline;
            delete customBadge.dataset.wasUnchecked;
        }

        if (hasText) {
            const allCustom = container.querySelectorAll('.custom-badge-wrapper');
            if (allCustom[allCustom.length - 1] === customBadge) {
                createCustomBadge(container, '');
            }
        }

        if (!hasText) {
            const allCustom = Array.from(container.querySelectorAll('.custom-badge-wrapper'));
            const emptyCustoms = allCustom.filter(b => b.querySelector('input').value.trim() === '');

            if (emptyCustoms.length > 1) {
                emptyCustoms.forEach(badge => {
                    if (badge !== customBadge) {
                        badge.remove();
                    }
                });
            }
        }
    });

    const firstStandard = container.querySelector('.standard-badge');
    if (firstStandard) {
        container.insertBefore(customBadge, firstStandard);
    } else {
        container.appendChild(customBadge);
    }
}

function renderTagPage(parent, page) {
    const textContainer = document.createElement('div');
    textContainer.className = 'text-input-container';

    if (page.description) {
        const desc = document.createElement('p');
        desc.className = 'tag-page-description';
        desc.textContent = page.description;
        textContainer.appendChild(desc);
    }

    const tagContainer = document.createElement('div');
    tagContainer.className = 'tag-input-container';
    tagContainer.id = 'tag-input-container';


    const inputField = document.createElement('input');
    inputField.className = 'tag-input-field';
    inputField.id = 'tag-input-field';
    inputField.type = 'text';
    inputField.placeholder = page.placeholder || 'Add a theme...';

    const enterHint = document.createElement('span');
    enterHint.className = 'enter-hint';
    enterHint.textContent = '↵ Enter';
    tagContainer.appendChild(enterHint);

    inputField.addEventListener('input', () => {
        if (inputField.value.trim().length > 0) {
            enterHint.classList.add('visible');
        } else {
            enterHint.classList.remove('visible');
        }
    });

    // Handle Enter key for tag creation - use keydown and keyup for better compatibility
    inputField.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.keyCode === 13) {
            e.preventDefault();
            e.stopPropagation();
            const value = inputField.value.trim();
            if (value) {
                addTag(tagContainer, value, inputField);
                inputField.value = '';
                enterHint.classList.remove('visible');
            }
            return false;
        }
        if (e.key === 'Backspace' && inputField.value === '') {
            const tags = tagContainer.querySelectorAll('.tag');
            if (tags.length > 0) {
                tags[tags.length - 1].remove();
            }
        }
    });

    // Also listen for keyup as a fallback for some browsers/IME issues
    inputField.addEventListener('keyup', (e) => {
        if (e.key === 'Enter' || e.keyCode === 13) {
            e.preventDefault();
            e.stopPropagation();
        }
    });

    // Prevent form submission if wrapped in a form
    inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' || e.keyCode === 13) {
            e.preventDefault();
            e.stopPropagation();
            const value = inputField.value.trim();
            if (value) {
                addTag(tagContainer, value, inputField);
                inputField.value = '';
                enterHint.classList.remove('visible');
            }
            return false;
        }
    });

    tagContainer.onclick = (e) => {
        if (e.target === tagContainer) inputField.focus();
    };

    const savedTags = userSelections[page.id] || [];
    savedTags.forEach(tag => addTag(tagContainer, tag, inputField));

    tagContainer.insertBefore(inputField, enterHint);

    textContainer.appendChild(tagContainer);
    parent.appendChild(textContainer);
}

function renderTextPage(parent, page) {
    const textContainer = document.createElement('div');
    textContainer.className = 'text-input-container';

    if (page.description) {
        const desc = document.createElement('p');
        desc.textContent = page.description;
        desc.style.marginBottom = '24px';
        desc.style.color = '#6b7280';
        textContainer.appendChild(desc);
    }

    const savedData = userSelections[page.id] || {};

    page.fields.forEach(field => {
        const group = document.createElement('div');
        group.className = 'input-group';

        if (field.label) {
            const label = document.createElement('label');
            label.className = 'input-label';
            label.textContent = field.label;
            label.htmlFor = field.id;
            group.appendChild(label);
        }

        const isTextArea = field.type === 'textarea';
        const input = document.createElement(isTextArea ? 'textarea' : 'input');
        input.className = `text-input ${isTextArea ? 'text-area' : ''}`;
        input.id = field.id;
        input.placeholder = field.placeholder || '';
        if (!isTextArea) input.type = 'text';

        if (savedData[field.id]) input.value = savedData[field.id];

        group.appendChild(input);

        if (field.hint) {
            const hint = document.createElement('p');
            hint.className = 'input-hint';
            hint.textContent = field.hint;
            group.appendChild(hint);
        }

        textContainer.appendChild(group);
    });

    parent.appendChild(textContainer);
}

// --- INTERACTION LOGIC ---

function addTag(container, text, inputRef) {
    const currentTags = Array.from(container.querySelectorAll('.tag span:first-child'))
        .map(span => span.textContent);
    if (currentTags.includes(text)) return;

    const tag = document.createElement('div');
    tag.className = `tag`;
    tag.innerHTML = `
    <span>${text}</span>
    <span class="tag-remove">
        <svg viewBox="0 0 24 24">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
    </span>
    `;

    tag.querySelector('.tag-remove').onclick = () => tag.remove();
    container.insertBefore(tag, inputRef);
}

function toggleStandardSelection(badge) {
    const id = badge.getAttribute('data-id');
    const pageId = PREFERENCE_PAGES[currentPageIndex].id;

    if (!userSelections[pageId]) userSelections[pageId] = [];

    if (badge.classList.contains('is-filled')) {
        badge.classList.remove('is-filled');
        badge.querySelector('svg').innerHTML = ICONS.outline;
        userSelections[pageId] = userSelections[pageId].filter(itemId => itemId !== id);
    } else {
        badge.classList.add('is-filled');
        badge.querySelector('svg').innerHTML = ICONS.filled;
        userSelections[pageId].push(id);
    }
}

// --- NAVIGATION & SAVING ---

function updateNavigationButtons() {
    const navContainer = document.getElementById('nav-buttons');
    navContainer.innerHTML = '';

    const isFirst = currentPageIndex === 0;
    const isLast = currentPageIndex === PREFERENCE_PAGES.length - 1;

    if (!isFirst) {
        const btn = createNavButton('Back', 'back');
        btn.onclick = () => { saveCurrentPageData(); currentPageIndex--; initializePage(); };
        btn.prepend(createNavIcon('left'));
        navContainer.appendChild(btn);
    }

    if (!isLast) {
        const btn = createNavButton('Continue', '');
        btn.onclick = () => { saveCurrentPageData(); currentPageIndex++; initializePage(); };
        btn.append(createNavIcon('right'));
        navContainer.appendChild(btn);
    } else {
        const btn = createNavButton('Submit Preferences', '');
        btn.onclick = submitPreferences;
        btn.append(createNavIcon('submit'));
        navContainer.appendChild(btn);
    }
}

function createNavButton(text, extraClass) {
    const btn = document.createElement('button');
    btn.className = `nav-button ${extraClass}`.trim();
    btn.textContent = text;
    return btn;
}

function createNavIcon(type) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    if (type === 'left') {
        svg.innerHTML = '<line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 5 5 12 12 19"></polyline>';
    } else if (type === 'right') {
        svg.innerHTML = '<line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>';
    } else if (type === 'submit') {
        svg.innerHTML = '<polyline points="20 6 9 17 4 12"></polyline>';
    }
    return svg;
}

function saveCurrentPageData() {
    const page = PREFERENCE_PAGES[currentPageIndex];

    if (page.type === 'badges') {
        const container = document.getElementById('content-container');
        const selections = [];

        container.querySelectorAll('.standard-badge.is-filled').forEach(badge => {
            selections.push(badge.getAttribute('data-id'));
        });

        if (page.allowCustom) {
            container.querySelectorAll('.custom-badge-wrapper').forEach(badgeWrapper => {
                const input = badgeWrapper.querySelector('input');
                const val = input.value.trim();
                if (val && badgeWrapper.classList.contains('is-filled')) {
                    selections.push(val);
                }
            });
        }
        userSelections[page.id] = selections;
    }
    else if (page.type === 'tags') {
        const container = document.getElementById('tag-input-container');
        if (container) {
            const tags = Array.from(container.querySelectorAll('.tag span:first-child'))
                .map(span => span.textContent.trim());
            userSelections[page.id] = tags;
        }
    }
    else if (page.type === 'text') {
        const data = {};
        page.fields.forEach(field => {
            const el = document.getElementById(field.id);
            if (el) data[field.id] = el.value;
        });
        userSelections[page.id] = data;
    }
}

function submitPreferences() {
    saveCurrentPageData();
    console.log('Final Selections:', userSelections);
    localStorage.setItem('userPreferences', JSON.stringify(userSelections));
    if (window.electronAPI) {
        window.electronAPI.send('preference-complete');
    } else {
        alert('Preferences Submitted!');
    }
}

document.addEventListener('DOMContentLoaded', initializePage);
