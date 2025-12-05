
import React from 'react';

// --- Constants for Column Widths (Scaled up ~1.3-1.5x) ---
export const COL = {
  ID: "w-[90px] min-w-[90px]",
  COMPANY: "w-[340px] min-w-[340px]",
  TEXT_SM: "w-[180px] min-w-[180px]",
  TEXT_MD: "w-[240px] min-w-[240px]",
  TEXT_LG: "w-[420px] min-w-[420px]",
  TEXT_XL: "w-[600px] min-w-[600px]",
  DATE: "w-[220px] min-w-[220px]",
  STATUS: "w-[200px] min-w-[200px]",
  NUM: "w-[160px] min-w-[160px]",
  ACTION: "w-[80px] min-w-[80px]"
};

// --- Expandable Cell Component with improved aesthetics ---
export const ExpandableContent = ({ content, widthClass = COL.TEXT_LG }: { content: string, widthClass?: string }) => {
  return (
    <div className={`group relative ${widthClass}`}>
      <div className="truncate text-base text-gray-500 leading-relaxed cursor-default w-full font-medium transition-all duration-300 group-hover:text-lime-700">
        {content}
      </div>
      <div className="hidden group-hover:block absolute left-0 -top-2 z-50 w-full min-w-[400px] max-w-[500px] animate-in fade-in zoom-in-95 duration-200">
        {/* Popup card with lime glow effect */}
        <div className="relative bg-white rounded-2xl border border-gray-300 overflow-hidden" style={{ boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 25px 50px -12px rgba(0, 0, 0, 0.15)' }}>
          {/* Subtle lime glow at top */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-24 pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(132, 204, 22, 0.15) 0%, transparent 70%)',
              filter: 'blur(20px)'
            }}
          />
          <div className="relative p-6">
            <div className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap font-sans">
              {content}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- QnA Expandable Component with improved aesthetics ---
export const QnAExpandable = ({ qnaData, widthClass = COL.TEXT_XL }: { qnaData: Record<string, any>, widthClass?: string }) => {
  const entries = Object.entries(qnaData || {});
  const isEmpty = entries.length === 0;

  return (
    <div className={`group relative ${widthClass}`}>
      {/* Default / Collapsed View */}
      <div className="text-base text-gray-500 cursor-default w-full font-medium transition-all duration-300 group-hover:text-lime-700">
        {isEmpty ? (
          <span className="text-gray-400 italic">No Q&A data</span>
        ) : (
          <span className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-lime-50 text-lime-700 border border-lime-200 text-xs font-bold">
              {entries.length}
            </span>
            <span>Q&A pairs</span>
          </span>
        )}
      </div>

      {/* Hover / Expanded View with lime glow */}
      {!isEmpty && (
        <div className="hidden group-hover:block absolute left-0 -top-2 z-50 w-full min-w-[500px] max-w-[700px] max-h-[600px] animate-in fade-in zoom-in-95 duration-200">
          <div className="relative bg-white rounded-2xl border border-gray-300 overflow-hidden" style={{ boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 25px 50px -12px rgba(0, 0, 0, 0.15)' }}>
            {/* Lime glow at top */}
            <div
              className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-48 pointer-events-none"
              style={{
                background: 'conic-gradient(from 180deg at 50% 50%, #ffffff 120deg, #ecfccb 140deg, #bef264 160deg, #84cc16 180deg, #bef264 200deg, #ecfccb 220deg, #ffffff 240deg)',
                filter: 'blur(50px)',
                opacity: 0.6
              }}
            />
            <div className="relative p-6 overflow-y-auto max-h-[550px]">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
                <h3 className="text-lg font-bold text-gray-800" style={{ fontFamily: "'Libre Baskerville', serif" }}>Q&A Details</h3>
                <span className="text-xs text-lime-600 font-semibold uppercase tracking-wider">{entries.length} items</span>
              </div>

              <div className="space-y-4">
                {entries.map(([question, answer], index) => (
                  <div key={index} className="bg-white/60 rounded-xl p-4 border border-gray-100 hover:border-lime-200 hover:bg-lime-50/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-lime-50 text-lime-700 border border-lime-200 flex items-center justify-center text-xs font-bold">
                        Q
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-800 leading-relaxed">{question}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gray-50 text-gray-500 border border-gray-200 flex items-center justify-center text-xs font-bold">
                        A
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                          {typeof answer === 'object' ? JSON.stringify(answer, null, 2) : String(answer)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Table Helper Components with improved aesthetics ---

export const HeaderCell = ({ children, className = '', width = '' }: { children?: React.ReactNode, className?: string, width?: string }) => (
  <th className={`px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest bg-gray-50/80 border-b-2 border-gray-200 align-middle ${className} ${width}`}>
    <div className="flex items-center gap-2 cursor-pointer group whitespace-nowrap hover:text-lime-600 transition-all duration-300">
      {children}
    </div>
  </th>
);

export const Cell = ({ children, className = '', ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={`px-6 py-4 text-base text-gray-700 border-b border-gray-100 bg-white align-middle group-hover/row:bg-lime-50/40 transition-all duration-200 ${className}`} {...props}>
    {children}
  </td>
);
