
import React from 'react';
import { Tab } from '../types';
import {
  Zap,
  Calendar,
  Settings,
  Briefcase,
  Layers,
  FileText,
  ClipboardCheck
} from 'lucide-react';

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  setIsCollapsed
}) => {

  const navItems = [
    { id: Tab.APPLICATION, label: 'Application', icon: Layers },
    { id: Tab.STARTUP, label: 'Startup', icon: Briefcase },
    { id: Tab.MEETING, label: 'Meeting', icon: Calendar },
    { id: Tab.FORMS, label: 'Forms', icon: FileText },
    { id: Tab.PITCH_SCREENING, label: 'Pitch Screening', icon: ClipboardCheck },
  ];

  const handleSidebarClick = () => {
    if (isCollapsed) {
      setIsCollapsed(false);
    }
  };

  // Company logo click handler - navigates to Application table (home function)
  const handleLogoClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveTab(Tab.APPLICATION);
    setIsCollapsed(true);
  };

  return (
    <div
      onClick={handleSidebarClick}
      className={`
        relative h-full bg-white flex flex-col border-r border-gray-200 cursor-pointer shadow-sm
        ${isCollapsed ? 'items-center' : 'items-stretch'}
      `}
    >
      {/* Logo Section - Clickable to go to Application table (replaces home button) */}
      <div className={`h-24 flex items-center flex-none ${isCollapsed ? 'justify-center' : 'px-8'}`}>
        <button
          onClick={handleLogoClick}
          className="flex items-center gap-4 group transition-transform duration-200 hover:scale-105 active:scale-95"
          title="Go to Applications"
        >
          <div className={`relative flex-none w-10 h-10 bg-gradient-to-br from-lime-500 to-lime-600 rounded-xl flex items-center justify-center text-white shadow-md group-hover:shadow-lg group-hover:shadow-lime-200 transition-all duration-200 ${isCollapsed ? 'scale-90' : 'scale-100'}`}>
            <Zap size={20} fill="currentColor" />
          </div>
          {!isCollapsed && (
             <span className="text-xl font-bold tracking-tight text-gray-900 whitespace-nowrap group-hover:text-lime-700 transition-colors duration-200">
               InvestFlow
             </span>
          )}
        </button>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto overflow-x-hidden no-scrollbar border-t border-gray-100">

        {/* Primary Tabs */}
        {navItems.map((item, index) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={(e) => {
                e.stopPropagation();
                setActiveTab(item.id);
                setIsCollapsed(false);
              }}
              className={`
                w-full flex items-center gap-4 px-4 py-3.5 rounded-xl group relative
                transition-all duration-300 ease-out
                ${isActive
                  ? 'bg-lime-50 text-lime-800 border border-lime-300 shadow-sm'
                  : 'text-gray-600 hover:text-lime-700 hover:bg-lime-50/50 border border-transparent hover:border-lime-200'}
                ${isCollapsed ? 'justify-center' : ''}
              `}
              style={{ animationDelay: `${index * 50}ms` }}
              title={isCollapsed ? item.label : undefined}
            >
              {/* Active indicator glow */}
              {isActive && (
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-lime-100/50 to-emerald-100/50 blur-sm -z-10" />
              )}

              <item.icon
                size={22}
                strokeWidth={2}
                className={`flex-none transition-all duration-200 ${isActive ? 'text-lime-600' : 'text-gray-400 group-hover:text-lime-600'}`}
              />

              {!isCollapsed && (
                <span className={`text-base whitespace-nowrap transition-colors duration-200 ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </span>
              )}
            </button>
          );
        })}

      </div>

      {/* User & Settings Footer */}
      <div className="p-5 flex-none border-t border-gray-100">
         <button
            onClick={(e) => { e.stopPropagation(); setIsCollapsed(false); }}
            className={`w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-lime-50/50 hover:shadow-sm border border-transparent hover:border-lime-200 transition-all duration-200 ${isCollapsed ? 'justify-center' : ''}`}
         >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-lime-50 to-emerald-50 border border-lime-300 flex items-center justify-center text-lime-700 font-bold text-xs flex-none shadow-sm">
              JD
            </div>
            {!isCollapsed && (
                <div className="text-left overflow-hidden flex-1">
                    <p className="text-sm font-semibold text-gray-800 truncate">John Doe</p>
                    <p className="text-xs text-gray-400 truncate">john@investflow.com</p>
                </div>
            )}
            {!isCollapsed && <Settings size={18} className="text-gray-400 hover:text-lime-600 transition-colors duration-200" />}
         </button>
      </div>
    </div>
  );
};
