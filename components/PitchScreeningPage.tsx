import React, { useState } from 'react';

interface Question {
  id: number;
  text: string;
  glowColor: string;
}

interface PitchScreeningPageProps {
  onComplete?: () => void;
  searchQuery?: string;
}

export const PitchScreeningPage: React.FC<PitchScreeningPageProps> = ({ onComplete, searchQuery = '' }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState(false);

  // Only green and blue for the glow effect
  const glowColors = ['#22c55e', '#3b82f6'];

  const getRandomGlow = () => {
    return glowColors[Math.floor(Math.random() * glowColors.length)];
  };

  const isDuplicate = (text: string, excludeId?: number) => {
    const lowerCheck = text.toLowerCase();
    return questions.some(q => q.id !== excludeId && q.text.toLowerCase() === lowerCheck);
  };

  const handleSubmit = () => {
    const text = inputValue.trim();
    if (text === '') return;

    if (isDuplicate(text)) {
      setInputError(true);
      setTimeout(() => setInputError(false), 400);
      return;
    }

    const newQuestion: Question = {
      id: Date.now(),
      text,
      glowColor: getRandomGlow()
    };

    setQuestions(prev => [...prev, newQuestion]);
    setInputValue('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  const handleDelete = (id: number) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
  };

  const handleEditBlur = (id: number, newText: string) => {
    const trimmed = newText.trim();
    if (trimmed === '' || isDuplicate(trimmed, id)) {
      // Revert to original
      return;
    }
    setQuestions(prev => prev.map(q =>
      q.id === id ? { ...q, text: trimmed } : q
    ));
  };

  // Calculate scroll progress
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
      const progress = scrollHeight > clientHeight
        ? (scrollTop / (scrollHeight - clientHeight)) * 100
        : 0;
      setScrollProgress(progress);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F5F4] overflow-hidden" style={{ fontFamily: "'Open Sans', sans-serif" }}>
      {/* Header */}
      <div className="flex-shrink-0 w-full px-5 py-8 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          PITCH SCREENING QUESTIONS
        </h1>
      </div>

      {/* Scroll Progress Indicator */}
      <div className="fixed top-0 left-0 w-full h-1 bg-white/40 z-50">
        <div
          className="h-full bg-blue-500 transition-[width] duration-100"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Scrollable Question List */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto overflow-x-hidden px-5 min-h-0"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#D1D5DB transparent'
        }}
      >
        <div className="w-full max-w-[600px] mx-auto flex flex-col gap-5 justify-end min-h-full pb-5">
          {questions.length === 0 ? (
            <div className="text-center text-gray-400 text-sm mb-5 animate-in fade-in duration-500">
              Ask AI.
            </div>
          ) : (
            questions
              .filter(q => q.text.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((question, index) => (
                <div
                  key={question.id}
                  className="relative bg-white rounded-[21px] px-7 py-5 border border-gray-200 flex-shrink-0 overflow-hidden animate-in slide-in-from-bottom-8 duration-300"
                  style={{
                    boxShadow: `0 10px 25px -5px color-mix(in srgb, ${question.glowColor} 30%, transparent), 0 4px 10px -5px color-mix(in srgb, ${question.glowColor} 30%, transparent)`
                  }}
                >
                  {/* Glow Effect */}
                  <div
                    className="absolute top-[-20px] left-1/2 -translate-x-1/2 w-1/2 h-10 pointer-events-none z-0"
                    style={{
                      background: question.glowColor,
                      filter: 'blur(40px)',
                      opacity: 0.6
                    }}
                  />

                  <div className="relative z-[1] flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-1 flex-1">
                      <span className="text-[11px] uppercase font-bold text-gray-400 tracking-widest select-none">
                        Question {String(index + 1).padStart(2, '0')}
                      </span>
                      <span
                        contentEditable
                        suppressContentEditableWarning
                        spellCheck={false}
                        onBlur={(e) => handleEditBlur(question.id, e.currentTarget.textContent || '')}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), e.currentTarget.blur())}
                        className="text-base text-gray-700 leading-relaxed outline-none border-b border-transparent focus:border-gray-200 transition-colors break-words"
                      >
                        {question.text}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDelete(question.id)}
                      className="text-gray-200 p-2 rounded-lg transition-all duration-200 hover:bg-rose-50 hover:text-red-500 cursor-pointer mt-0.5 flex-shrink-0"
                      title="Delete"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      </svg>
                    </button>
                  </div>
                </div>
              ))
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="flex-shrink-0 w-full p-5 flex justify-center">
        <div
          className={`
            bg-white backdrop-blur-xl rounded-full p-1.5
            shadow-[0_10px_25px_-5px_rgba(0,0,0,0.1)] border border-gray-300
            flex items-center transition-all duration-200 w-full max-w-[600px]
            focus-within:-translate-y-0.5 focus-within:shadow-[0_25px_60px_-10px_rgba(0,0,0,0.15)]
            ${inputError ? 'border-red-300 animate-shake' : ''}
          `}
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => { setInputValue(e.target.value); setInputError(false); }}
            onKeyPress={handleKeyPress}
            placeholder="Type a new question..."
            autoComplete="off"
            className="flex-1 px-6 py-3.5 text-base bg-transparent border-none outline-none text-gray-900 placeholder-gray-400 min-w-0"
          />
          <button
            onClick={handleSubmit}
            className="w-11 h-11 bg-gray-900 rounded-full flex items-center justify-center text-white cursor-pointer flex-shrink-0 transition-all duration-200 hover:bg-black active:scale-[0.92]"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-4px); }
          40% { transform: translateX(4px); }
          60% { transform: translateX(-2px); }
          80% { transform: translateX(2px); }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>
    </div>
  );
};
