
import React, { useState, useRef, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Tab, ApplicationData, StartupData, MeetingData } from '../types';
import { Play, Minus, Square, X } from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  viewMode: 'dashboard' | 'summary' | 'review';
  counts: { app: number; startup: number; meeting: number };
  onBack?: () => void;
  showBackButton?: boolean;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  viewMode,
  counts,
  onBack,
  showBackButton
}) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Click Outside Logic
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node) &&
        !isSidebarCollapsed
      ) {
        setIsSidebarCollapsed(true);
      }
    }
    if (!isSidebarCollapsed) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSidebarCollapsed]);

  const getCurrentCount = () => {
    switch (activeTab) {
      case Tab.APPLICATION: return counts.app;
      case Tab.STARTUP: return counts.startup;
      case Tab.MEETING: return counts.meeting;
      default: return 0;
    }
  };

  const handleStartRecording = () => {
    window.electronAPI?.send('open-detachable-window');
  };

  const handleMinimize = () => {
    window.electronAPI?.send('minimize-main-window');
  };

  const handleMaximize = () => {
    window.electronAPI?.send('maximize-main-window');
  };

  const handleClose = () => {
    window.electronAPI?.send('close-main-window');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden font-sans text-gray-800 bg-[#F5F5F4] relative">
      {/* Window Controls - Fixed at highest z-index, always visible above blur */}
      {/* Drag Region - Top 32px of the window */}
      <div
        className="fixed top-0 left-0 right-0 h-8 z-[9998]"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      />

      <div
        className="fixed top-3 right-4 z-[9999] flex items-center gap-1.5"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        <button
          onClick={handleMinimize}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-white/90 hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all duration-200 backdrop-blur-sm border border-gray-200/50 shadow-sm cursor-pointer"
          title="Minimize"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          <Minus size={12} />
        </button>
        <button
          onClick={handleMaximize}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-white/90 hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all duration-200 backdrop-blur-sm border border-gray-200/50 shadow-sm cursor-pointer"
          title="Maximize"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          <Square size={10} />
        </button>
        <button
          onClick={handleClose}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-white/90 hover:bg-rose-50 text-gray-400 hover:text-rose-500 transition-all duration-200 backdrop-blur-sm border border-gray-200/50 shadow-sm cursor-pointer"
          title="Close"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          <X size={12} />
        </button>
      </div>
      {/* Sidebar Container - Increased widths for larger fonts */}
      <div
        ref={sidebarRef}
        className="fixed top-0 left-0 h-full z-50 shadow-xl shadow-gray-200/30"
        style={{ width: isSidebarCollapsed ? '88px' : '320px' }}
      >
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />
      </div>

      {/* Layout Spacer - Increased width */}
      <div className="flex-none h-full w-[88px]" />

      {/* Backdrop Blur */}
      <div
        className={`fixed inset-0 bg-white/40 backdrop-blur-sm z-40 ${isSidebarCollapsed ? 'hidden' : 'block'}`}
      />

      {/* Main Layout Area */}
      <main className="flex-1 flex flex-col min-w-0 relative z-0">
        <Header
          activeTab={activeTab}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          viewMode={viewMode}
          onBack={onBack}
          showBackButton={showBackButton}
        />

        <div className="flex-1 px-6 pb-6 pt-0 overflow-hidden relative flex flex-col">
          <div className="bg-white rounded-3xl border border-gray-200/80 h-full flex flex-col relative overflow-hidden transition-all duration-500 ease-out" style={{ boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 25px 50px -12px rgba(0, 0, 0, 0.12)' }}>

            {/* Page Header (Only in Dashboard Mode, not for Forms or Pitch Screening) */}
            {viewMode === 'dashboard' && activeTab !== Tab.FORMS && activeTab !== Tab.PITCH_SCREENING && (
              <div className="flex-none px-10 py-7 flex items-end justify-between bg-white z-10 animate-in fade-in slide-in-from-top-2 duration-300 border-b border-gray-100">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 tracking-tight" style={{ fontFamily: "'Libre Baskerville', serif" }}>
                    {activeTab === Tab.APPLICATION ? 'Application' : activeTab === Tab.STARTUP ? 'Startup' : 'Meeting'}
                  </h1>
                </div>
                <div className="text-xs font-bold text-lime-700 uppercase tracking-widest bg-lime-50 px-4 py-2 rounded-full border border-lime-300">
                  {getCurrentCount()} Active Records
                </div>
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-hidden relative">
              {children}
            </div>
          </div>
        </div>
      </main>

      {/* Floating Action Button with lime gradient */}
      <button
        onClick={handleStartRecording}
        className="fixed bottom-10 right-10 z-[60] w-14 h-14 bg-gradient-to-br from-lime-500 to-lime-600 hover:from-lime-600 hover:to-lime-700 text-white rounded-2xl shadow-lg hover:shadow-xl hover:shadow-lime-200 flex items-center justify-center group transition-all duration-300 hover:scale-105 active:scale-95 animate-in zoom-in duration-300"
        title="Start Recording"
      >
        <Play size={22} fill="currentColor" className="ml-0.5" />
      </button>
    </div>
  );
};
