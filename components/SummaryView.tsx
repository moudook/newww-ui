
import React, { useState, useEffect } from 'react';
import { Save, Edit3, Clock, X, ChevronDown, MessageSquare, Search } from 'lucide-react';
import { SummaryBlock, ApplicationData, StartupData } from '../types';

interface SummaryViewProps {
  title: string;
  subtitle?: string;
  data: SummaryBlock[]; // The saved data
  onBack: () => void;
  onSave: (newData: SummaryBlock[]) => void;
  searchQuery?: string;
  applicationData?: ApplicationData; // Optional - for application summary with Q&A and status
  startupData?: StartupData; // Optional - for startup summary with Q&A (no status)
  onStatusChange?: (id: string, newStatus: 'pending' | 'accepted' | 'rejected') => void;
}

// --- Utils: Simple Word Diff (LCS) ---
type DiffToken = { type: 'same' | 'added' | 'removed'; value: string };

/**
 * Computes the difference between two texts using the Longest Common Subsequence (LCS) algorithm
 * @param oldText - The original text to compare
 * @param newText - The new text to compare
 * @returns An array of DiffToken objects representing the differences
 */
function computeDiff(oldText: string, newText: string): DiffToken[] {
  const a = oldText.split(/\s+/);
  const b = newText.split(/\s+/);
  const m = a.length;
  const n = b.length;
  
  const C = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        C[i][j] = C[i - 1][j - 1] + 1;
      } else {
        C[i][j] = Math.max(C[i][j - 1], C[i - 1][j]);
      }
    }
  }

  let i = m;
  let j = n;
  const result: DiffToken[] = [];

  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      result.unshift({ type: 'same', value: a[i - 1] });
      i--; j--;
    } else if (C[i - 1][j] > C[i][j - 1]) {
      result.unshift({ type: 'removed', value: a[i - 1] });
      i--;
    } else {
      result.unshift({ type: 'added', value: b[j - 1] });
      j--;
    }
  }
  while (i > 0) { result.unshift({ type: 'removed', value: a[i - 1] }); i--; }
  while (j > 0) { result.unshift({ type: 'added', value: b[j - 1] }); j--; }

  return result;
}

// --- Components ---

/**
 * Modal component that displays the differences between two versions of text
 * @param oldText - The original text to compare
 * @param newText - The new text to compare
 * @param onClose - Function to call when the modal is closed
 */
const DiffModal = ({ oldText, newText, onClose }: { oldText: string, newText: string, onClose: () => void }) => {
  const diff = computeDiff(oldText, newText);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/10 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-2xl max-w-3xl w-full flex flex-col max-h-[80vh] ring-1 ring-black/5 animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
        <div className="flex items-center justify-between p-8 border-b border-gray-100">
          <div className="flex items-center gap-4 text-gray-900">
            <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                <Clock className="w-6 h-6" />
            </div>
            <div>
                <h3 className="text-2xl font-bold tracking-tight">Version History</h3>
                <p className="text-sm text-gray-500 font-medium">Comparing previous saved state</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-900 transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <div className="p-10 overflow-y-auto leading-relaxed text-gray-600 font-sans text-lg">
          <p>
            {diff.map((token, idx) => {
              if (token.type === 'added') {
                return (
                  <span key={idx} className="bg-emerald-100 text-emerald-800 px-1 py-0.5 rounded mx-0.5 font-medium border border-emerald-200/50">
                    {token.value}
                  </span>
                );
              }
              if (token.type === 'removed') {
                return (
                  <span key={idx} className="bg-rose-50 text-rose-400 px-1 py-0.5 rounded mx-0.5 line-through decoration-rose-300 opacity-70">
                    {token.value}
                  </span>
                );
              }
              return <span key={idx} className="text-gray-500"> {token.value} </span>;
            })}
          </p>
        </div>

        <div className="p-6 bg-gray-50/50 border-t border-gray-100 rounded-b-[2rem] flex justify-end gap-8 text-sm">
            <div className="flex items-center gap-3">
                <span className="w-3 h-3 bg-rose-400 rounded-full"></span>
                <span className="text-gray-500 font-medium">Removed</span>
            </div>
            <div className="flex items-center gap-3">
                <span className="w-3 h-3 bg-emerald-400 rounded-full"></span>
                <span className="text-gray-500 font-medium">Added</span>
            </div>
        </div>
      </div>
    </div>
  );
};

interface EditableCardProps {
  item: SummaryBlock;
  originalItem: SummaryBlock;
  onUpdate: (id: string, newContent: string) => void;
}

/**
 * Component that renders an editable summary card with history and diff functionality
 * @param item - The current summary block being displayed
 * @param originalItem - The original summary block for comparison
 * @param onUpdate - Function to call when the content is updated
 */
const EditableSummaryCard: React.FC<EditableCardProps> = ({ item, originalItem, onUpdate }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showDiff, setShowDiff] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Check if saved version is different from previous saved version (History)
  const hasHistory = originalItem.previousContent && originalItem.previousContent.trim() !== originalItem.content.trim();
  
  // Check if current draft is different from saved version (Dirty)
  const isDirty = item.content !== originalItem.content;
  
  // Active state is defined as hovered or being edited
  const isActive = isHovered || isEditing;

  return (
    <>
      <div 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`
          flex flex-col p-8 rounded-3xl bg-white
          relative overflow-hidden group transition-all duration-300 ease-out
          ${isActive ? 'border border-gray-300 shadow-lg -translate-y-1' : 'border border-gray-200 shadow-sm'}
        `}
        style={{ minHeight: '320px' }}
      >
        {/* Unsaved Changes Indicator */}
        {isDirty && (
          <div className="absolute top-6 right-6 flex h-3 w-3 z-20" title="Unsaved changes">
             <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500 animate-pulse"></span>
          </div>
        )}
        
        {/* History Indicator (visible on hover) */}
        {!isDirty && hasHistory && isHovered && !isEditing && (
            <button 
                onClick={(e) => {
                    e.stopPropagation();
                    setShowDiff(true);
                }}
                className="absolute top-5 right-5 p-2 bg-gray-50 text-gray-500 rounded-full hover:bg-gray-100 hover:text-indigo-600 z-20 transition-all animate-in fade-in duration-200"
                title="View History"
            >
                <Clock size={18} />
            </button>
        )}

        {/* Content Section - Now at the top */}
        <div 
          className="flex-1 relative cursor-text group/content mb-6"
          onClick={() => setIsEditing(true)}
        >
            {isEditing ? (
              <textarea
                autoFocus
                value={item.content}
                onChange={(e) => onUpdate(item.id, e.target.value)}
                onBlur={() => setIsEditing(false)}
                className="w-full h-full resize-none focus:outline-none bg-transparent text-gray-700 leading-relaxed p-0 placeholder-gray-300 text-lg font-medium"
                placeholder="Click to add notes..."
              />
            ) : (
              <div className="h-full">
                {item.content ? (
                  <p className={`text-gray-600 text-lg leading-relaxed whitespace-pre-wrap transition-opacity duration-200 ${!isHovered ? 'line-clamp-[10]' : ''}`}>
                    {item.content}
                  </p>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-300 gap-3 select-none py-10 opacity-40">
                    <span className="text-base font-medium">Empty section</span>
                  </div>
                )}
                
                {/* Fade effect */}
                {!isActive && item.content && (
                    <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-white to-transparent pointer-events-none transition-opacity duration-300" />
                )}
              </div>
            )}
        </div>

        {/* Title Section - Now at the bottom */}
        <div className="flex justify-between items-end pt-6 border-t border-gray-100 mt-auto">
            <h2 className="text-sm font-bold text-gray-900 tracking-wider uppercase">
                {item.title}
            </h2>
        </div>
      </div>

      {showDiff && originalItem.previousContent && (
        <DiffModal 
            oldText={originalItem.previousContent} 
            newText={originalItem.content} 
            onClose={() => setShowDiff(false)} 
        />
      )}
    </>
  );
};

// Read-Only Summary Card with Glow Effect (for Application note blocks)
const ReadOnlySummaryCard: React.FC<{ item: SummaryBlock }> = ({ item }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Styles for the glow effect animation
  const glowRaysStyle = `
    @keyframes card-deep-breathe {
      0% {
        transform: translateX(-50%) scale(1.0);
        opacity: 0.6;
      }
      100% {
        transform: translateX(-50%) scale(1.6);
        opacity: 0.95;
      }
    }
    @keyframes card-deep-breathe-opacity {
      0% { opacity: 0.4; }
      100% { opacity: 0.8; }
    }
  `;

  return (
    <div
      onClick={() => !isExpanded && setIsExpanded(true)}
      className="relative rounded-3xl border border-gray-300 overflow-hidden transition-all duration-500 ease-out hover:border-lime-300"
      style={{
        height: isExpanded ? '400px' : '80px',
        backgroundColor: 'white',
        cursor: isExpanded ? 'default' : 'pointer',
        boxShadow: isExpanded ? '0 10px 25px rgba(0, 0, 0, 0.1), 0 30px 60px rgba(0, 0, 0, 0.1)' : '0 4px 6px rgba(0, 0, 0, 0.05), 0 10px 20px rgba(0, 0, 0, 0.08)'
      }}
    >
      <style>{glowRaysStyle}</style>

      {/* Glow Effects */}
      <div
        className="absolute z-[1] pointer-events-none"
        style={{
          top: '-140px',
          left: '50%',
          width: '600px',
          height: '400px',
          background: 'conic-gradient(from 180deg at 50% 50%, #ffffff 120deg, #ecfccb 140deg, #bef264 160deg, #84cc16 180deg, #bef264 200deg, #ecfccb 220deg, #ffffff 240deg)',
          filter: 'blur(55px)',
          transformOrigin: '50% 50%',
          animation: 'card-deep-breathe 6s ease-in-out infinite alternate'
        }}
      />
      <div
        className="absolute z-[2] pointer-events-none"
        style={{
          top: '-50px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '300px',
          height: '150px',
          background: 'radial-gradient(circle, rgba(132, 204, 22, 0.4) 0%, transparent 70%)',
          filter: 'blur(40px)',
          animation: 'card-deep-breathe-opacity 6s ease-in-out infinite alternate'
        }}
      />

      {/* Content */}
      <div className="relative z-10 p-6 h-full flex flex-col">
        {/* Title Row */}
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <h2 className="text-lg font-bold text-gray-800 tracking-tight">{item.title}</h2>
        </div>

        {/* Notes Body */}
        <div
          className={`flex-1 transition-all duration-300 overflow-y-auto ${
            isExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          style={{
            transform: isExpanded ? 'translateY(0)' : 'translateY(10px)'
          }}
        >
          {item.content ? (
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
              {item.content}
            </p>
          ) : (
            <p className="text-sm text-gray-400 italic">No content available</p>
          )}
        </div>
      </div>

      {/* Click outside to collapse */}
      {isExpanded && (
        <div
          className="fixed inset-0 z-[-1]"
          onClick={(e) => { e.stopPropagation(); setIsExpanded(false); }}
        />
      )}
    </div>
  );
};

// Q&A Section Component for Applications
const QnASection: React.FC<{ qnaData: Record<string, any> }> = ({ qnaData }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const entries = Object.entries(qnaData || {});

  if (entries.length === 0) {
    return (
      <div className="p-8 rounded-3xl bg-white border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600 border border-indigo-100">
            <MessageSquare size={20} />
          </div>
          <h2 className="text-sm font-bold text-gray-900 tracking-wider uppercase">Q&A</h2>
        </div>
        <p className="text-gray-400 text-sm">No Q&A data available</p>
      </div>
    );
  }

  return (
    <div className="p-8 rounded-3xl bg-white border border-gray-200 hover:border-lime-300 shadow-sm hover:shadow-md transition-all duration-300">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between mb-4"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600 border border-indigo-100">
            <MessageSquare size={20} />
          </div>
          <h2 className="text-sm font-bold text-gray-900 tracking-wider uppercase">Q&A ({entries.length} pairs)</h2>
        </div>
        <ChevronDown
          size={20}
          className={`text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
        />
      </button>
      {isExpanded && (
        <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
          {entries.map(([question, answer], idx) => (
            <div key={idx} className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm font-semibold text-gray-700 mb-2">Q: {question}</p>
              <p className="text-sm text-gray-600">A: {String(answer)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Pitch Screening Card Component (Read-Only Note Block style with expandable Q&A)
const PitchScreeningCard: React.FC<{ pitchData?: Record<string, any>; companyName?: string }> = ({ pitchData, companyName }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null);

  // Styles for the glow effect animation
  const glowRaysStyle = `
    @keyframes deep-breathe {
      0% {
        transform: translateX(-50%) scale(1.0);
        opacity: 0.6;
      }
      100% {
        transform: translateX(-50%) scale(1.6);
        opacity: 0.95;
      }
    }
    @keyframes deep-breathe-opacity {
      0% { opacity: 0.4; }
      100% { opacity: 0.8; }
    }
  `;

  const entries = Object.entries(pitchData || {});

  const formatConfidence = (val: number) => {
    const percentage = Math.round(val * 100);
    let cssClass = percentage >= 90 ? "conf-high" : (percentage >= 70 ? "conf-med" : "conf-low");
    return { text: `${percentage}%`, css: cssClass };
  };

  if (entries.length === 0) {
    return (
      <div
        className="relative rounded-3xl border border-gray-200 overflow-hidden cursor-pointer transition-all duration-500"
        style={{
          height: isExpanded ? '400px' : '80px',
          backgroundColor: 'white'
        }}
        onClick={() => !isExpanded && setIsExpanded(true)}
      >
        <style>{glowRaysStyle}</style>
        {/* Glow Effects */}
        <div
          className="absolute z-[1] pointer-events-none"
          style={{
            top: '-140px',
            left: '50%',
            width: '600px',
            height: '400px',
            background: 'conic-gradient(from 180deg at 50% 50%, #ffffff 120deg, #ecfccb 140deg, #bef264 160deg, #84cc16 180deg, #bef264 200deg, #ecfccb 220deg, #ffffff 240deg)',
            filter: 'blur(55px)',
            transformOrigin: '50% 50%',
            animation: 'deep-breathe 6s ease-in-out infinite alternate'
          }}
        />
        <div
          className="absolute z-[2] pointer-events-none"
          style={{
            top: '-50px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '300px',
            height: '150px',
            background: 'radial-gradient(circle, rgba(132, 204, 22, 0.4) 0%, transparent 70%)',
            filter: 'blur(40px)',
            animation: 'deep-breathe-opacity 6s ease-in-out infinite alternate'
          }}
        />
        {/* Content */}
        <div className="relative z-10 p-6 h-full flex flex-col">
          <h2 className="text-lg font-bold text-gray-800 tracking-tight">Pitch Screening</h2>
          <p className="text-gray-400 text-sm mt-2">No pitch screening data available</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative rounded-3xl border border-gray-300 overflow-hidden transition-all duration-500 ease-out hover:border-lime-300"
      style={{
        height: isExpanded ? (selectedQuestion ? '700px' : '500px') : '340px',
        width: '100%',
        backgroundColor: 'white',
        cursor: isExpanded ? 'default' : 'pointer',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05), 0 25px 50px -12px rgba(0, 0, 0, 0.12)'
      }}
      onClick={() => !isExpanded && setIsExpanded(true)}
    >
      <style>{glowRaysStyle}</style>
      {/* Glow Effects */}
      <div
        className="absolute z-[1] pointer-events-none"
        style={{
          top: '-140px',
          left: '50%',
          width: '600px',
          height: '400px',
          background: 'conic-gradient(from 180deg at 50% 50%, #ffffff 120deg, #ecfccb 140deg, #bef264 160deg, #84cc16 180deg, #bef264 200deg, #ecfccb 220deg, #ffffff 240deg)',
          filter: 'blur(55px)',
          transformOrigin: '50% 50%',
          animation: 'deep-breathe 6s ease-in-out infinite alternate'
        }}
      />
      <div
        className="absolute z-[2] pointer-events-none"
        style={{
          top: '-50px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '300px',
          height: '150px',
          background: 'radial-gradient(circle, rgba(132, 204, 22, 0.4) 0%, transparent 70%)',
          filter: 'blur(40px)',
          animation: 'deep-breathe-opacity 6s ease-in-out infinite alternate'
        }}
      />

      {/* Close Button (when expanded) */}
      {isExpanded && (
        <button
          onClick={(e) => { e.stopPropagation(); setIsExpanded(false); setSelectedQuestion(null); }}
          className="absolute top-6 right-6 z-20 w-9 h-9 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-100 transition-all duration-200 hover:rotate-90"
        >
          <X size={18} className="text-gray-500" />
        </button>
      )}

      {/* Content */}
      <div className="relative z-10 p-8 h-full flex flex-col">
        {/* Header */}
        <div className="flex-shrink-0 mb-4">
          <p className="text-xs font-semibold text-lime-600 uppercase tracking-wider mb-1">
            {companyName || 'Company'}
          </p>
          <h2 className="text-2xl font-bold text-gray-800" style={{ fontFamily: "'Libre Baskerville', serif" }}>
            Pitch Screening
          </h2>
        </div>

        {!isExpanded ? (
          /* Contracted View - List of Questions */
          <div
            className="flex-1 overflow-y-auto pr-2"
            style={{
              maskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)'
            }}
          >
            {entries.map(([question]) => (
              <div
                key={question}
                className="flex items-center py-3 border-b border-gray-100 text-gray-600 text-base font-medium"
              >
                <span className="text-lime-500 text-xl mr-3">•</span>
                {question.length > 40 ? question.substring(0, 40) + "..." : question}
              </div>
            ))}
          </div>
        ) : selectedQuestion ? (
          /* Focused View - Single Q&A */
          <div className="flex-1 flex flex-col overflow-hidden">
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedQuestion(null); }}
              className="flex items-center gap-2 text-lime-600 font-semibold text-sm mb-5 hover:text-lime-800 transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              Back to results
            </button>
            <div className="flex-1 overflow-y-auto pr-3">
              {(() => {
                const details = pitchData?.[selectedQuestion];
                const confData = details?.confidence ? formatConfidence(details.confidence) : null;
                return (
                  <>
                    <h3 className="text-xl font-bold text-gray-800 mb-5" style={{ fontFamily: "'Libre Baskerville', serif" }}>
                      {selectedQuestion}
                    </h3>
                    <p className="text-base text-gray-600 leading-relaxed mb-6">
                      {details?.answer || 'No answer available'}
                    </p>
                    <div className="pt-4 border-t border-gray-200 flex items-center gap-3 text-xs text-gray-400">
                      {confData && (
                        <span className={`px-2.5 py-1 rounded-full font-bold uppercase ${
                          confData.css === 'conf-high' ? 'bg-lime-50 text-lime-800 border border-lime-200' :
                          confData.css === 'conf-med' ? 'bg-amber-50 text-amber-800 border border-amber-200' :
                          'bg-rose-50 text-rose-800 border border-rose-200'
                        }`}>
                          {confData.text} Score
                        </span>
                      )}
                      {details?.citations && (
                        <span className="bg-gray-100 px-2 py-1 rounded text-gray-500">
                          {details.citations.length} Citations Used
                        </span>
                      )}
                      {details?.search_used !== undefined && (
                        <Search size={16} className={details.search_used ? 'text-lime-500' : 'text-gray-300'} />
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        ) : (
          /* Expanded View - List of Q&A Blocks */
          <div className="flex-1 overflow-y-auto pr-3 mt-2">
            {entries.map(([question, details]: [string, any]) => {
              const confData = details?.confidence ? formatConfidence(details.confidence) : null;
              return (
                <div
                  key={question}
                  onClick={(e) => { e.stopPropagation(); setSelectedQuestion(question); }}
                  className="mb-6 p-5 rounded-xl bg-white border border-gray-200 hover:bg-lime-50/30 hover:border-lime-300 transition-all cursor-pointer hover:-translate-y-0.5 hover:shadow-md"
                >
                  <h3 className="text-base font-bold text-gray-800 mb-2" style={{ fontFamily: "'Libre Baskerville', serif" }}>
                    {question}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed line-clamp-4 mb-3">
                    {details?.answer || 'No answer available'}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                    {confData && (
                      <span className={`px-2.5 py-1 rounded-full font-bold uppercase ${
                        confData.css === 'conf-high' ? 'bg-lime-50 text-lime-800 border border-lime-200' :
                        confData.css === 'conf-med' ? 'bg-amber-50 text-amber-800 border border-amber-200' :
                        'bg-rose-50 text-rose-800 border border-rose-200'
                      }`}>
                        {confData.text} Confidence
                      </span>
                    )}
                    {details?.citations && (
                      <span className="bg-gray-100 px-2 py-1 rounded text-gray-500">
                        {details.citations.length} Citations
                      </span>
                    )}
                    <Search
                      size={16}
                      className={`ml-auto ${details?.search_used ? 'text-lime-500' : 'text-gray-300'}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// Feedback Modal Component (shown when status changes to accepted/rejected)
const FeedbackModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (feedback: string) => void;
  statusChange: 'accepted' | 'rejected' | null;
}> = ({ isOpen, onClose, onSubmit, statusChange }) => {
  const [feedback, setFeedback] = useState('');

  if (!isOpen) return null;

  // Styles for the glow effect animation
  const glowRaysStyle = `
    @keyframes feedback-deep-breathe {
      0% {
        transform: translateX(-50%) scale(1.0);
        opacity: 0.6;
      }
      100% {
        transform: translateX(-50%) scale(1.6);
        opacity: 0.95;
      }
    }
    @keyframes feedback-deep-breathe-opacity {
      0% { opacity: 0.4; }
      100% { opacity: 0.8; }
    }
  `;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback.trim()) {
      onSubmit(feedback);
      setFeedback('');
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-900/10 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div
        className="relative w-[400px] rounded-[20px] border border-gray-200 overflow-hidden bg-white"
        style={{ boxShadow: '0 20px 40px rgba(0, 0, 0, 0.05)' }}
      >
        <style>{glowRaysStyle}</style>

        {/* Glow Effects */}
        <div
          className="absolute z-[1] pointer-events-none"
          style={{
            top: '-140px',
            left: '50%',
            width: '600px',
            height: '400px',
            background: 'conic-gradient(from 180deg at 50% 50%, #ffffff 120deg, #ecfccb 140deg, #bef264 160deg, #84cc16 180deg, #bef264 200deg, #ecfccb 220deg, #ffffff 240deg)',
            filter: 'blur(55px)',
            transformOrigin: '50% 50%',
            animation: 'feedback-deep-breathe 6s ease-in-out infinite alternate'
          }}
        />
        <div
          className="absolute z-[2] pointer-events-none"
          style={{
            top: '-50px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '300px',
            height: '150px',
            background: 'radial-gradient(circle, rgba(132, 204, 22, 0.4) 0%, transparent 70%)',
            filter: 'blur(40px)',
            animation: 'feedback-deep-breathe-opacity 6s ease-in-out infinite alternate'
          }}
        />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-1.5 rounded-full opacity-40 hover:opacity-100 hover:bg-gray-100 transition-all duration-200 hover:rotate-90"
          aria-label="Close"
        >
          <X size={18} className="text-gray-500" />
        </button>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="relative z-10 p-6 flex flex-col justify-end" style={{ minHeight: '200px' }}>
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-bold text-gray-800 tracking-tight">Feedback</h2>
            <button
              type="submit"
              className="p-2 flex items-center justify-center"
              aria-label="Submit"
            >
              <svg
                className="w-5 h-5 text-gray-600 opacity-60 hover:opacity-100 hover:translate-x-1 transition-all duration-300"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </div>
          <input
            type="text"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder={`Reason for ${statusChange === 'accepted' ? 'accepting' : 'rejecting'}...`}
            className="w-full bg-transparent border-none outline-none text-sm text-gray-600 placeholder-gray-400 transition-colors focus:text-black"
            autoComplete="off"
            autoFocus
          />
        </form>
      </div>
    </div>
  );
};

// Status Badge Component for Applications
const StatusSection: React.FC<{
  applicationId: string;
  status: 'pending' | 'accepted' | 'rejected';
  onStatusChange?: (id: string, newStatus: 'pending' | 'accepted' | 'rejected', feedback?: string) => void;
}> = ({ applicationId, status, onStatusChange }) => {
  const [showFeedback, setShowFeedback] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<'accepted' | 'rejected' | null>(null);

  const statusConfig = {
    pending: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', label: 'Pending' },
    accepted: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', label: 'Accepted' },
    rejected: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', label: 'Rejected' }
  };

  const config = statusConfig[status];
  const isLocked = status === 'accepted' || status === 'rejected';

  const handleStatusChange = (newStatus: 'pending' | 'accepted' | 'rejected') => {
    if (newStatus === 'accepted' || newStatus === 'rejected') {
      // Show feedback modal before confirming change
      setPendingStatus(newStatus);
      setShowFeedback(true);
    } else {
      // For pending status, change immediately without feedback
      onStatusChange && onStatusChange(applicationId, newStatus);
    }
  };

  const handleFeedbackSubmit = (feedback: string) => {
    if (pendingStatus && onStatusChange) {
      onStatusChange(applicationId, pendingStatus, feedback);
    }
    setShowFeedback(false);
    setPendingStatus(null);
  };

  const handleFeedbackClose = () => {
    // User closed without providing feedback - still apply the change
    if (pendingStatus && onStatusChange) {
      onStatusChange(applicationId, pendingStatus);
    }
    setShowFeedback(false);
    setPendingStatus(null);
  };

  return (
    <>
      <div className="p-6 rounded-3xl bg-white border border-gray-200 hover:border-lime-300 shadow-sm hover:shadow-md transition-all duration-300">
        <h2 className="text-sm font-bold text-gray-900 tracking-wider uppercase mb-4">Application Status</h2>
        <div className="relative">
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value as 'pending' | 'accepted' | 'rejected')}
            disabled={isLocked}
            className={`
              appearance-none w-full pl-4 pr-10 py-3 text-base font-bold rounded-xl border-2 focus:ring-0 transition-all
              ${config.bg} ${config.text} ${config.border}
              ${isLocked ? 'cursor-not-allowed opacity-70' : 'cursor-pointer hover:shadow-sm'}
            `}
          >
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
          <ChevronDown
            className={`absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 pointer-events-none ${config.text} ${isLocked ? 'opacity-30' : 'opacity-70'}`}
          />
        </div>
        {isLocked && (
          <p className="text-xs text-gray-400 mt-2">Status is locked after being {status}</p>
        )}
      </div>

      {/* Feedback Modal */}
      <FeedbackModal
        isOpen={showFeedback}
        onClose={handleFeedbackClose}
        onSubmit={handleFeedbackSubmit}
        statusChange={pendingStatus}
      />
    </>
  );
};

export /**
 * Component that displays a summary view with editable cards and save functionality
 * @param title - The title of the summary view
 * @param subtitle - The subtitle of the summary view (optional)
 * @param data - The summary blocks to display
 * @param onBack - Function to call when the back button is clicked
 * @param onSave - Function to call when the save button is clicked
 * @param searchQuery - Query to filter the summaries (optional)
 * @param applicationData - Optional application data for Q&A and status display
 * @param onStatusChange - Optional callback for status changes
 */
const SummaryView: React.FC<SummaryViewProps> = ({
  title,
  subtitle = "Due Diligence Notebook",
  data,
  onBack,
  onSave,
  searchQuery = '',
  applicationData,
  startupData,
  onStatusChange
}) => {
  const [drafts, setDrafts] = useState<SummaryBlock[]>(data);

  useEffect(() => {
    setDrafts(data);
  }, [data]);

  const handleUpdateContent = (id: string, newContent: string) => {
    setDrafts(prev => prev.map(block =>
      block.id === id ? { ...block, content: newContent } : block
    ));
  };

  const handleManualSave = () => {
    onSave(drafts);
  };

  const hasUnsavedChanges = drafts.some((draft, idx) => {
    const original = data.find(d => d.id === draft.id);
    return original && original.content !== draft.content;
  });

  const filteredSummaries = drafts.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-[#F5F5F4] overflow-auto pb-20 animate-in fade-in duration-500">
      {/* Header */}
      <div className="px-10 py-6 flex-none bg-white/95 backdrop-blur-md sticky top-0 z-40 border-b border-gray-200 shadow-sm">
          <div className="flex items-center justify-between w-full">
            {/* Title Only - Back button removed */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{title}</h1>
                <p className="text-sm text-gray-400 font-bold mt-1 uppercase tracking-wide">{subtitle}</p>
            </div>

            <button
            onClick={handleManualSave}
            disabled={!hasUnsavedChanges}
            className={`
                flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold shadow-sm transition-all duration-200
                ${hasUnsavedChanges
                ? 'bg-gray-900 text-white hover:bg-black hover:shadow-lg active:scale-95'
                : 'bg-white text-gray-300 border border-gray-100 cursor-not-allowed'}
            `}
            >
            <Save size={18} />
            {hasUnsavedChanges ? 'Save Changes' : 'Saved'}
            </button>
         </div>
      </div>

      {/* Grid Layout - Adaptive Columns */}
      <div className="flex-1 p-10 overflow-y-auto">
        <div className="w-full">
            {/* Status, Q&A, and Pitch Screening Section for Applications */}
            {applicationData && (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(400px,1fr))] gap-8 mb-8">
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <StatusSection
                    applicationId={applicationData.id}
                    status={applicationData.status}
                    onStatusChange={onStatusChange}
                  />
                </div>
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: '50ms' }}>
                  <QnASection qnaData={applicationData.QnA} />
                </div>
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: '100ms' }}>
                  <PitchScreeningCard
                    pitchData={applicationData.pitchScreeningQnA}
                    companyName={applicationData.companyName}
                  />
                </div>
              </div>
            )}

            {/* Q&A and Pitch Screening Section for Startups (no status section) */}
            {startupData && (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(400px,1fr))] gap-8 mb-8">
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <QnASection qnaData={startupData.QnA || {}} />
                </div>
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: '50ms' }}>
                  <PitchScreeningCard
                    pitchData={startupData.pitchScreeningQnA}
                    companyName={startupData.companyName}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-[repeat(auto-fill,minmax(400px,1fr))] gap-8">
                {filteredSummaries.length > 0 ? (
                filteredSummaries.map((item, idx) => {
                    const original = data.find(d => d.id === item.id) || item;
                    const extraOffset = applicationData ? 3 : (startupData ? 2 : 0);
                    return (
                     <div key={item.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-backwards" style={{ animationDelay: `${(idx + extraOffset) * 50}ms` }}>
                        {/* Use ReadOnlySummaryCard for Applications, EditableSummaryCard for Startups and others */}
                        {applicationData ? (
                          <ReadOnlySummaryCard item={item} />
                        ) : (
                          <EditableSummaryCard
                            item={item}
                            originalItem={original}
                            onUpdate={handleUpdateContent}
                          />
                        )}
                     </div>
                    );
                })
                ) : (
                <div className="col-span-full py-24 text-center animate-in fade-in zoom-in-95 duration-300">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                        <Edit3 size={28} />
                    </div>
                    <div className="text-gray-900 font-medium mb-2 text-lg">No notes found</div>
                    <div className="text-sm text-gray-400">Try adjusting your search filters</div>
                </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};
