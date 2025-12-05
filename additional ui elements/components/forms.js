
// Form Builder Application
class FormBuilderApp {
    constructor() {
        this.state = {
            blocks: [
                { id: 'b1', label: 'Startups Name', type: 'text', locked: true, required: true },
                { id: 'b2', label: 'Contact Email', type: 'email', locked: true, required: true },
                { id: 'b3', label: 'Sector Interest', type: 'radio', options: 'Custom, B2B, B2C, D2C, Marketplace, SaaS', locked: false, required: true },
                { id: 'b4', label: 'Funding Stage', type: 'radio', options: 'Pre-Seed, Seed, Series A, Series B', locked: false, required: true }
            ],
            isEditMode: false,
            formData: {},
            validationErrors: {},
            editingBlockId: null
        };

        this.init();
    }

    init() {
        this.loadFromStorage();
        this.bindEvents();
        this.render();
    }

    bindEvents() {
        // Mode toggle
        document.getElementById('modeToggle').addEventListener('click', () => this.toggleEditMode());

        // Edit actions
        document.getElementById('addBlockBtn').addEventListener('click', () => this.addBlock());
        document.getElementById('saveLayoutBtn').addEventListener('click', () => this.saveLayout());

        // Form submission
        document.getElementById('mainForm').addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Return button
        document.getElementById('returnBtn').addEventListener('click', () => {
            if (window.electronAPI) {
                window.electronAPI.send('return-to-dashboard');
            } else {
                location.reload();
            }
        });
    }

    loadFromStorage() {
        try {
            const saved = localStorage.getItem('goldenForm');
            if (saved) {
                const parsed = JSON.parse(saved);
                this.state.blocks = parsed.map(p => {
                    const original = this.state.blocks.find(d => d.id === p.id);
                    return (original && original.locked) ? { ...p, locked: true } : p;
                });
            }
        } catch (e) {
            this.showNotification('Error loading saved form data', 'error');
            console.error('Error loading saved form data:', e);
        }
    }

    saveToStorage() {
        try {
            localStorage.setItem('goldenForm', JSON.stringify(this.state.blocks));
            return true;
        } catch (e) {
            this.showNotification('Error saving form data', 'error');
            console.error('Error saving form data:', e);
            return false;
        }
    }

    toggleEditMode() {
        this.state.isEditMode = !this.state.isEditMode;
        document.body.classList.toggle('edit-mode', this.state.isEditMode);

        const btn = document.getElementById('modeToggle');
        btn.innerHTML = this.state.isEditMode ? 'Exit Editor' : 'Edit Layout';
        btn.classList.toggle('active', this.state.isEditMode);

        document.getElementById('editActions').style.display =
            this.state.isEditMode ? 'flex' : 'none';

        this.render();
    }

    addBlock() {
        const id = 'blk' + Date.now();
        const newBlock = {
            id,
            label: 'New Question',
            type: 'text',
            required: false,
            locked: false
        };

        this.state.blocks.push(newBlock);
        this.render();

        // Auto-open edit panel for new block
        setTimeout(() => this.toggleBlockEdit(id), 50);

        // Scroll to new block
        setTimeout(() => {
            const newElement = document.querySelector(`.card[data-id="${id}"]`);
            if (newElement) {
                newElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 100);
    }

    toggleBlockEdit(id) {
        // Close all other edit panels
        document.querySelectorAll('.card').forEach(c => c.classList.remove('editing'));

        // Toggle current
        const card = document.querySelector(`.card[data-id="${id}"]`);
        if (card) {
            const isEditing = card.classList.contains('editing');

            if (!isEditing) {
                card.classList.add('editing');
                this.state.editingBlockId = id;
            } else {
                this.state.editingBlockId = null;
            }
        }
    }

    saveBlockData(id) {
        const block = this.state.blocks.find(b => b.id === id);
        if (!block) return;

        // Get form values
        const labelInput = document.getElementById(`lbl-${id}`);
        const typeSelect = document.getElementById(`type-${id}`);
        const optionsInput = document.getElementById(`opt-${id}`);
        const requiredSelect = document.getElementById(`required-${id}`);

        // Validate inputs
        if (!labelInput.value.trim()) {
            this.showNotification('Label cannot be empty', 'error');
            return;
        }

        // Update block
        block.label = labelInput.value.trim();
        block.type = typeSelect.value;
        block.required = requiredSelect.value === 'true';

        if (['radio', 'dropdown'].includes(block.type)) {
            block.options = optionsInput.value.trim();
        }

        // Close edit panel
        document.querySelector(`.card[data-id="${id}"]`).classList.remove('editing');
        this.state.editingBlockId = null;

        // Re-render
        this.render();
        this.showNotification('Block updated successfully', 'success');
    }

    updateUI(id) {
        const type = document.getElementById(`type-${id}`).value;
        const optionsBox = document.getElementById(`opt-box-${id}`);
        optionsBox.style.display = ['radio', 'dropdown'].includes(type) ? 'block' : 'none';
    }

    deleteBlock(id) {
        const block = this.state.blocks.find(b => b.id === id);
        if (!block) return;

        if (block.locked) {
            this.showNotification('Cannot delete locked block', 'error');
            return;
        }

        if (confirm(`Remove "${block.label}"?`)) {
            this.state.blocks = this.state.blocks.filter(b => b.id !== id);
            this.render();
            this.showNotification('Block removed', 'success');
        }
    }

    saveLayout() {
        if (this.saveToStorage()) {
            const btn = document.getElementById('saveLayoutBtn');
            const oldText = btn.innerText;
            btn.innerText = 'Saved!';

            setTimeout(() => {
                btn.innerText = oldText;
            }, 1500);

            this.showNotification('Layout saved successfully', 'success');
        }
    }

    render() {
        const container = document.getElementById('form-body');
        container.innerHTML = '';

        this.state.blocks.forEach((block, index) => {
            const el = document.createElement('div');
            el.className = `card ${block.locked ? 'locked' : ''}`;
            el.draggable = this.state.isEditMode;
            el.dataset.index = index;
            el.dataset.id = block.id;

            // HTML Structure
            el.innerHTML = `
    <!-- Edit Header (Visible in Edit Mode) -->
    <div class="edit-header">
        <div style="display:flex; align-items:center; gap:8px;">
            <span class="drag-grip">⋮⋮</span>
            <span style="font-size:12px; font-weight:800; color:var(--secondary); letter-spacing:0.05em">
                ${block.type.toUpperCase()}
            </span>
        </div>
        <div style="display:flex; gap:4px;">
            ${!block.locked ? `
                                <button type="button" class="icon-btn edit-btn" data-id="${block.id}">Edit</button>
                                <button type="button" class="icon-btn danger delete-btn" data-id="${block.id}">×</button>
                            ` : '<span style="font-size:12px; opacity:0.5; margin-right:8px;">🔒 Locked</span>'}
        </div>
    </div>

    <!-- View Content -->
    <div class="view-content">
        <label class="label-text" for="${block.id}">${block.label}${block.required ? ' *' : ''}</label>
        ${this.renderInput(block)}
        <div class="validation-error" id="error-${block.id}"></div>
    </div>

    <!-- Config Panel (Hidden) -->
    <div class="config-panel">
        <div class="row-grid">
            <div>
                <label style="font-size:11px; font-weight:800; color:var(--secondary); display:block; margin-bottom:4px;">TYPE</label>
                <select id="type-${block.id}" class="type-select" data-id="${block.id}">
                    <option value="text" ${block.type === 'text' ? 'selected' : ''}>Text Input</option>
                    <option value="email" ${block.type === 'email' ? 'selected' : ''}>Email Input</option>
                    <option value="dropdown" ${block.type === 'dropdown' ? 'selected' : ''}>Dropdown Select</option>
                    <option value="radio" ${block.type === 'radio' ? 'selected' : ''}>Tags (Radio)</option>
                </select>
            </div>
            <div>
                <label style="font-size:11px; font-weight:800; color:var(--secondary); display:block; margin-bottom:4px;">LABEL</label>
                <input type="text" id="lbl-${block.id}" value="${block.label}">
            </div>
        </div>
        <div id="opt-box-${block.id}" style="display:${['dropdown', 'radio'].includes(block.type) ? 'block' : 'none'}; margin-bottom:20px;">
            <label style="font-size:11px; font-weight:800; color:var(--secondary); display:block; margin-bottom:4px;">OPTIONS (Comma separated)</label>
            <input type="text" id="opt-${block.id}" value="${block.options || ''}">
        </div>
        <div class="row-grid">
            <div>
                <label style="font-size:11px; font-weight:800; color:var(--secondary); display:block; margin-bottom:4px;">REQUIRED</label>
                <select id="required-${block.id}">
                    <option value="true" ${block.required ? 'selected' : ''}>Yes</option>
                    <option value="false" ${!block.required ? 'selected' : ''}>No</option>
                </select>
            </div>
            <div style="display: flex; align-items: flex-end;">
                <button type="button" class="btn primary save-btn" data-id="${block.id}">Done</button>
            </div>
        </div>
    </div>
    `;
            container.appendChild(el);
        });

        // Add event listeners for dynamic elements
        this.attachDynamicEventListeners();

        // Setup drag and drop if in edit mode
        if (this.state.isEditMode) {
            this.setupDrag();
        }
    }

    attachDynamicEventListeners() {
        // Edit buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                this.toggleBlockEdit(id);
            });
        });

        // Delete buttons
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                this.deleteBlock(id);
            });
        });

        // Save buttons
        document.querySelectorAll('.save-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                this.saveBlockData(id);
            });
        });

        // Type select
        document.querySelectorAll('.type-select').forEach(select => {
            select.addEventListener('change', (e) => {
                const id = e.target.dataset.id;
                this.updateUI(id);
            });
        });

        // Form inputs
        document.querySelectorAll('input, select, textarea').forEach(input => {
            input.addEventListener('blur', (e) => {
                this.validateField(e.target);
            });
        });
    }

    renderInput(block) {
        if (block.type === 'text') {
            return `<input type="text" id="${block.id}" name="${block.id}" ${block.required ? 'required' : ''} placeholder="Type here...">`;
        }

        if (block.type === 'email') {
            return `<input type="email" id="${block.id}" name="${block.id}" ${block.required ? 'required' : ''} placeholder="name@company.com">`;
        }

        const opts = (block.options || '').split(',').map(s => s.trim()).filter(o => o);

        if (block.type === 'dropdown') {
            return `<select id="${block.id}" name="${block.id}" ${block.required ? 'required' : ''}>
                <option value="">Select an option</option>
                ${opts.map(o => `<option value="${o}">${o}</option>`).join('')}
            </select>`;
        }

        if (block.type === 'radio') {
            return `<div class="radio-group">
                ${opts.map((o, idx) => `
                        <label class="radio-pill">
                            <input type="radio" id="${block.id}-${idx}" name="${block.id}" value="${o}" ${block.required ? 'required' : ''}>
                            ${o}
                        </label>
                    `).join('')}
            </div>`;
        }

        return '';
    }

    validateField(field) {
        const blockId = field.id;
        const block = this.state.blocks.find(b => b.id === blockId);

        if (!block) return true;

        const errorElement = document.getElementById(`error-${blockId}`);
        if (!errorElement) return true;

        let isValid = true;
        let errorMessage = '';

        if (block.required && !field.value.trim()) {
            isValid = false;
            errorMessage = 'This field is required';
        } else if (block.type === 'email' && field.value.trim()) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(field.value.trim())) {
                isValid = false;
                errorMessage = 'Please enter a valid email address';
            }
        }

        if (!isValid) {
            errorElement.textContent = errorMessage;
            errorElement.classList.add('show');
            field.style.borderColor = '#FECACA';
        } else {
            errorElement.classList.remove('show');
            field.style.borderColor = '';
        }

        return isValid;
    }

    validateForm() {
        let isValid = true;

        this.state.blocks.forEach(block => {
            const field = document.getElementById(block.id);
            if (field) {
                const fieldValid = this.validateField(field);
                if (!fieldValid) {
                    isValid = false;
                }
            }
        });

        return isValid;
    }

    handleFormSubmit(e) {
        e.preventDefault();

        if (this.state.isEditMode) {
            this.showNotification("Please exit edit mode before submitting", 'error');
            return;
        }

        if (!this.validateForm()) {
            this.showNotification("Please fix the errors in the form", 'error');
            return;
        }

        // Collect form data
        const formData = new FormData(e.target);
        const data = {};

        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }

        // Store form data
        this.state.formData = data;

        // Show success message
        document.getElementById('mainForm').style.display = 'none';
        document.querySelector('.sticky-toolbar').style.display = 'none';
        document.querySelector('.header').style.display = 'none';
        document.getElementById('success-msg').style.display = 'block';

        this.showNotification('Form submitted successfully', 'success');
    }

    setupDrag() {
        const items = document.querySelectorAll('.card');
        let dragSrc = null;

        items.forEach(item => {
            item.addEventListener('dragstart', e => {
                if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
                dragSrc = item;
                item.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
            });

            item.addEventListener('dragend', () => {
                items.forEach(i => i.classList.remove('dragging', 'drag-over'));
            });

            item.addEventListener('dragover', e => {
                e.preventDefault();
                return false;
            });

            item.addEventListener('dragenter', function () {
                if (this !== dragSrc) this.classList.add('drag-over');
            });

            item.addEventListener('dragleave', function () {
                this.classList.remove('drag-over');
            });

            item.addEventListener('drop', e => {
                e.stopPropagation();
                if (dragSrc !== this) {
                    const srcIdx = parseInt(dragSrc.dataset.index);
                    const targetIdx = parseInt(this.dataset.index);

                    // Don't allow moving locked items
                    const srcBlock = this.state.blocks[srcIdx];
                    if (srcBlock.locked) {
                        this.showNotification("Cannot move locked blocks", 'error');
                        return false;
                    }

                    // Reorder blocks
                    const [moved] = this.state.blocks.splice(srcIdx, 1);
                    this.state.blocks.splice(targetIdx, 0, moved);
                    this.render();
                }
                return false;
            });
        });
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = 'notification show';

        if (type === 'error') {
            notification.style.background = '#EF4444';
        } else if (type === 'success') {
            notification.style.background = '#10B981';
        } else {
            notification.style.background = 'var(--primary)';
        }

        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new FormBuilderApp();
});