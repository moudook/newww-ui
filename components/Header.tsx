import React from 'react';
import { Tab } from '../types';
import { Search, ArrowLeft } from 'lucide-react';

interface HeaderProps {
  activeTab: Tab;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  viewMode: 'dashboard' | 'summary' | 'review';
  onBack?: () => void;
  showBackButton?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  searchQuery,
  setSearchQuery,
  viewMode,
  onBack,
  showBackButton
}) => {
  const getBreadcrumbTitle = () => {
    if (viewMode === 'review') return 'Meeting Review';
    if (viewMode === 'summary') {
      return activeTab === Tab.MEETING ? 'Meeting Details' : 'Startup Details';
    }
    if (activeTab === Tab.FORMS) return 'Forms';
    if (activeTab === Tab.PITCH_SCREENING) return 'Pitch Screening';
    return activeTab === Tab.APPLICATION ? 'Application' :
      activeTab === Tab.STARTUP ? 'Startup' : 'Meeting';
  };

  return (
    <header className="h-14 px-4 pt-2 flex items-center justify-between bg-[#F5F5F4] flex-none z-10">

      {/* Breadcrumb - simplified with lime accent */}
      <div className="flex items-center gap-3 text-sm text-gray-400 font-medium" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        {showBackButton && (
          <button
            onClick={onBack}
            className="p-1.5 rounded-lg bg-white hover:bg-lime-50 border border-gray-200 hover:border-lime-300 shadow-sm text-gray-600 hover:text-lime-700 transition-all duration-200 animate-in fade-in slide-in-from-left-2"
            title="Go Back"
          >
            <ArrowLeft size={16} />
          </button>
        )}
        <span className="text-gray-900 font-semibold px-4 py-1.5 rounded-xl bg-white border border-gray-200 shadow-sm animate-in fade-in slide-in-from-left-2 duration-300 text-sm">
          {getBreadcrumbTitle()}
        </span>
      </div>

      {/* Search - Window controls moved to DashboardLayout at z-[100] */}
      <div className="flex items-center gap-4 mr-28">
        {/* Search with lime glow effect */}
        <div className="relative group" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
          {/* Subtle lime glow on focus */}
          <div className="absolute -inset-1 bg-gradient-to-r from-lime-100 to-emerald-100 rounded-2xl opacity-0 group-focus-within:opacity-50 blur-md transition-opacity duration-300" />
          <label className="relative block">
            {/* Extended clickable area - larger padding for easier clicking */}
            <span className="absolute -inset-6 cursor-text" />

            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-lime-600 transition-colors duration-300 pointer-events-none" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 h-8 py-1 bg-white border border-gray-300 hover:border-lime-400 focus:bg-white focus:border-lime-500 focus:ring-2 focus:ring-lime-200 rounded-xl text-sm w-56 placeholder-gray-400 outline-none shadow-sm transition-all duration-300 ease-out relative"
            />
          </label>
        </div>
      </div>
    </header>
  );
};
