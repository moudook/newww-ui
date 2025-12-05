import React, { useState, useEffect, useCallback } from 'react';
import { GripVertical, Lock, Plus, Check, X, AlertCircle } from 'lucide-react';

interface FormBlock {
  id: string;
  label: string;
  type: 'text' | 'email' | 'dropdown' | 'radio';
  options?: string;
  locked: boolean;
  required: boolean;
}

interface FormsPageProps {
  onComplete?: () => void;
}

export const FormsPage: React.FC<FormsPageProps> = ({ onComplete }) => {
  const [blocks, setBlocks] = useState<FormBlock[]>([
    { id: 'b1', label: 'Startups Name', type: 'text', locked: true, required: true },
    { id: 'b2', label: 'Contact Email', type: 'email', locked: true, required: true },
    { id: 'b3', label: 'Sector Interest', type: 'radio', options: 'Custom, B2B, B2C, D2C, Marketplace, SaaS', locked: false, required: true },
    { id: 'b4', label: 'Funding Stage', type: 'radio', options: 'Pre-Seed, Seed, Series A, Series B', locked: false, required: true }
  ]);

  const [isEditMode, setIsEditMode] = useState(false);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('goldenForm');
      if (saved) {
        const parsed = JSON.parse(saved);
        setBlocks(parsed.map((p: FormBlock) => {
          const original = blocks.find(d => d.id === p.id);
          return (original && original.locked) ? { ...p, locked: true } : p;
        }));
      }
    } catch (e) {
      console.error('Error loading saved form data:', e);
    }
  }, []);

  // Save to localStorage
  const saveToStorage = useCallback(() => {
    try {
      localStorage.setItem('goldenForm', JSON.stringify(blocks));
      return true;
    } catch (e) {
      console.error('Error saving form data:', e);
      return false;
    }
  }, [blocks]);

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const toggleEditMode = () => {
    setIsEditMode(!isEditMode);
    setEditingBlockId(null);
  };

  const addBlock = () => {
    const id = 'blk' + Date.now();
    const newBlock: FormBlock = {
      id,
      label: 'New Question',
      type: 'text',
      required: false,
      locked: false
    };
    setBlocks([...blocks, newBlock]);
    setEditingBlockId(id);
  };

  const deleteBlock = (id: string) => {
    const block = blocks.find(b => b.id === id);
    if (!block) return;

    if (block.locked) {
      showNotification('Cannot delete locked block', 'error');
      return;
    }

    if (confirm(`Remove "${block.label}"?`)) {
      setBlocks(blocks.filter(b => b.id !== id));
      showNotification('Block removed', 'success');
    }
  };

  const updateBlock = (id: string, updates: Partial<FormBlock>) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const saveLayout = () => {
    if (saveToStorage()) {
      showNotification('Layout saved successfully', 'success');
    }
  };

  const validateField = (blockId: string, value: string): string => {
    const block = blocks.find(b => b.id === blockId);
    if (!block) return '';

    if (block.required && !value.trim()) {
      return 'This field is required';
    }

    if (block.type === 'email' && value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value.trim())) {
        return 'Please enter a valid email address';
      }
    }

    return '';
  };

  const handleInputChange = (blockId: string, value: string) => {
    setFormData({ ...formData, [blockId]: value });
    const error = validateField(blockId, value);
    setErrors({ ...errors, [blockId]: error });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isEditMode) {
      showNotification('Please exit edit mode before submitting', 'error');
      return;
    }

    // Validate all fields
    const newErrors: Record<string, string> = {};
    let hasErrors = false;

    blocks.forEach(block => {
      const value = formData[block.id] || '';
      const error = validateField(block.id, value);
      if (error) {
        newErrors[block.id] = error;
        hasErrors = true;
      }
    });

    setErrors(newErrors);

    if (hasErrors) {
      showNotification('Please fix the errors in the form', 'error');
      return;
    }

    setIsSubmitted(true);
    showNotification('Form submitted successfully', 'success');
  };

  const handleReturn = () => {
    setIsSubmitted(false);
    if (onComplete) {
      onComplete();
    }
  };

  // Drag and drop handlers
  const handleDragStart = (index: number) => {
    if (blocks[index].locked) return;
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (targetIndex: number) => {
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newBlocks = [...blocks];
    const [moved] = newBlocks.splice(draggedIndex, 1);
    newBlocks.splice(targetIndex, 0, moved);
    setBlocks(newBlocks);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const renderInput = (block: FormBlock) => {
    const value = formData[block.id] || '';
    const error = errors[block.id];
    const baseInputClass = `w-full px-4 py-3.5 border rounded-xl text-[15px] outline-none transition-all duration-200 ${
      error ? 'border-red-300' : 'border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50'
    } ${isEditMode ? 'pointer-events-none bg-gray-50 text-gray-400' : 'bg-white'}`;

    if (block.type === 'text') {
      return (
        <input
          type="text"
          id={block.id}
          value={value}
          onChange={(e) => handleInputChange(block.id, e.target.value)}
          placeholder="Type here..."
          className={baseInputClass}
          disabled={isEditMode}
        />
      );
    }

    if (block.type === 'email') {
      return (
        <input
          type="email"
          id={block.id}
          value={value}
          onChange={(e) => handleInputChange(block.id, e.target.value)}
          placeholder="name@company.com"
          className={baseInputClass}
          disabled={isEditMode}
        />
      );
    }

    const options = (block.options || '').split(',').map(s => s.trim()).filter(o => o);

    if (block.type === 'dropdown') {
      return (
        <select
          id={block.id}
          value={value}
          onChange={(e) => handleInputChange(block.id, e.target.value)}
          className={baseInputClass}
          disabled={isEditMode}
        >
          <option value="">Select an option</option>
          {options.map((opt, idx) => (
            <option key={idx} value={opt}>{opt}</option>
          ))}
        </select>
      );
    }

    if (block.type === 'radio') {
      const pillColors = [
        { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', hoverBg: 'hover:bg-blue-50' },
        { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', hoverBg: 'hover:bg-yellow-50' },
        { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', hoverBg: 'hover:bg-green-50' },
        { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', hoverBg: 'hover:bg-red-50' },
      ];

      return (
        <div className="flex flex-wrap gap-3 mt-2">
          {options.map((opt, idx) => {
            const isSelected = value === opt;
            const colorSet = pillColors[idx % pillColors.length];

            return (
              <label
                key={idx}
                className={`
                  inline-flex items-center px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer
                  transition-all duration-200 select-none border
                  ${isSelected
                    ? `${colorSet.bg} ${colorSet.border} ${colorSet.text}`
                    : `bg-white border-gray-200 text-gray-500 ${colorSet.hoverBg} hover:${colorSet.border}`
                  }
                  ${isEditMode ? 'pointer-events-none opacity-60' : 'hover:-translate-y-0.5'}
                `}
              >
                <input
                  type="radio"
                  name={block.id}
                  value={opt}
                  checked={isSelected}
                  onChange={(e) => handleInputChange(block.id, e.target.value)}
                  className="sr-only"
                  disabled={isEditMode}
                />
                <span className="mr-2">{isSelected ? '↑' : '○'}</span>
                {opt}
              </label>
            );
          })}
        </div>
      );
    }

    return null;
  };

  if (isSubmitted) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center bg-white rounded-3xl p-12 shadow-lg max-w-md w-full">
          <div className="text-6xl text-emerald-500 mb-4">✦</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Preferences Saved</h2>
          <p className="text-gray-500 mb-8">We have updated your profile.</p>
          <button
            onClick={handleReturn}
            className="px-8 py-3 bg-gray-900 text-white rounded-full font-semibold hover:bg-black transition-colors"
          >
            Return
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-2xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
            Investment Preferences
          </h1>
          <p className="text-gray-500">Select your domain preferences</p>
        </div>

        {/* Toolbar */}
        <div className="sticky top-4 z-20 bg-white/90 backdrop-blur-lg border border-gray-200 rounded-full px-4 py-2.5 flex justify-between items-center mb-8 shadow-sm">
          <button
            onClick={toggleEditMode}
            className={`px-5 py-2 rounded-full font-semibold text-sm transition-all duration-200 border ${
              isEditMode
                ? 'bg-red-50 text-red-500 border-red-200'
                : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
            }`}
          >
            {isEditMode ? 'Exit Editor' : 'Edit Layout'}
          </button>

          {isEditMode && (
            <div className="flex gap-2">
              <button
                onClick={addBlock}
                className="px-5 py-2 rounded-full font-semibold text-sm bg-gray-900 text-white hover:bg-black transition-colors flex items-center gap-2"
              >
                <Plus size={16} />
                Add Block
              </button>
              <button
                onClick={saveLayout}
                className="px-5 py-2 rounded-full font-semibold text-sm bg-white text-gray-700 border border-gray-200 hover:border-gray-300 transition-colors"
              >
                Save
              </button>
            </div>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            {blocks.map((block, index) => (
              <div
                key={block.id}
                draggable={isEditMode && !block.locked}
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={handleDragLeave}
                onDrop={() => handleDrop(index)}
                onDragEnd={handleDragEnd}
                className={`
                  bg-white rounded-3xl p-8 transition-all duration-200 relative
                  ${block.locked ? 'bg-gray-50' : ''}
                  ${draggedIndex === index ? 'opacity-50 scale-[0.98] rotate-1 border-2 border-blue-500 shadow-xl z-50' : 'shadow-sm border border-transparent'}
                  ${dragOverIndex === index ? 'border-2 border-dashed border-blue-500 bg-blue-50' : ''}
                  ${!isEditMode ? 'hover:shadow-md' : ''}
                `}
              >
                {/* Edit Header */}
                {isEditMode && (
                  <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <GripVertical className="text-gray-400 cursor-grab active:cursor-grabbing" size={20} />
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                        {block.type}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      {block.locked ? (
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <Lock size={12} /> Locked
                        </span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setEditingBlockId(editingBlockId === block.id ? null : block.id)}
                            className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteBlock(block.id)}
                            className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"
                          >
                            <X size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* View Content */}
                {editingBlockId !== block.id && (
                  <div>
                    <label className="block text-lg font-bold text-gray-900 mb-4">
                      {block.label}
                      {block.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    {renderInput(block)}
                    {errors[block.id] && (
                      <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                        <AlertCircle size={12} />
                        {errors[block.id]}
                      </p>
                    )}
                  </div>
                )}

                {/* Config Panel */}
                {editingBlockId === block.id && (
                  <div className="bg-gray-50 -mx-8 -mb-8 mt-4 p-8 rounded-b-3xl border-t border-dashed border-gray-200">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                          Type
                        </label>
                        <select
                          value={block.type}
                          onChange={(e) => updateBlock(block.id, { type: e.target.value as FormBlock['type'] })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500"
                        >
                          <option value="text">Text Input</option>
                          <option value="email">Email Input</option>
                          <option value="dropdown">Dropdown Select</option>
                          <option value="radio">Tags (Radio)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                          Label
                        </label>
                        <input
                          type="text"
                          value={block.label}
                          onChange={(e) => updateBlock(block.id, { label: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    {['radio', 'dropdown'].includes(block.type) && (
                      <div className="mb-4">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                          Options (Comma separated)
                        </label>
                        <input
                          type="text"
                          value={block.options || ''}
                          onChange={(e) => updateBlock(block.id, { options: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                          Required
                        </label>
                        <select
                          value={block.required ? 'true' : 'false'}
                          onChange={(e) => updateBlock(block.id, { required: e.target.value === 'true' })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500"
                        >
                          <option value="true">Yes</option>
                          <option value="false">No</option>
                        </select>
                      </div>
                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() => setEditingBlockId(null)}
                          className="w-full px-5 py-3 rounded-xl font-semibold text-sm bg-gray-900 text-white hover:bg-black transition-colors flex items-center justify-center gap-2"
                        >
                          <Check size={16} />
                          Done
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Submit Button */}
          {!isEditMode && (
            <button
              type="submit"
              className="w-full mt-8 py-4 bg-gray-900 text-white rounded-xl font-semibold text-base hover:bg-black transition-all duration-200 shadow-lg hover:-translate-y-0.5"
            >
              Continue
            </button>
          )}
        </form>

        {/* Notification */}
        {notification && (
          <div
            className={`fixed bottom-6 right-6 px-5 py-3 rounded-full font-medium text-white shadow-lg transition-all duration-300 z-50 ${
              notification.type === 'error' ? 'bg-red-500' :
              notification.type === 'success' ? 'bg-emerald-500' : 'bg-gray-900'
            }`}
          >
            {notification.message}
          </div>
        )}
      </div>
    </div>
  );
};

export default FormsPage;
