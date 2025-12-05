import React, { useState } from 'react';
import { Tab, SummaryBlock, ApplicationData } from './types';
import { ApplicationTable } from './components/tables/ApplicationTable';
import { StartupTable } from './components/tables/StartupTable';
import { MeetingTable } from './components/tables/MeetingTable';
import { SummaryView } from './components/SummaryView';
import { FormsPage } from './components/FormsPage';
import { PitchScreeningPage } from './components/PitchScreeningPage';
import { useDashboardData } from './hooks/useDashboardData';
import { DashboardLayout } from './components/DashboardLayout';

export type ViewMode = 'dashboard' | 'summary' | 'review';

/**
 * Main application component that serves as the dashboard interface.
 * It manages the state for active tab, view mode, selected records, and search queries.
 * It orchestrates the display of different tables (applications, startups, meetings) 
 * and summary views based on the current state.
 */
export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.APPLICATION);
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');

  // Selection State
  const [selectedRecordId, setSelectedRecordId] = useState<string>('');
  const [selectedRecordName, setSelectedRecordName] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Data Logic Hook
  const {
    applications,
    startups,
    meetings,
    summaries,
    handleApplicationStatusChange,
    initSummaries,
    updateSummaries,
    updateMeetingSummaries
  } = useDashboardData();

  // --- Handlers ---

  const handleBackToDashboard = () => {
    setViewMode('dashboard');
    setSelectedRecordId('');
    setSelectedRecordName('');
    setSearchQuery('');
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    handleBackToDashboard();
  };

  const handleApplicationClick = (id: string, name: string) => {
    setSelectedRecordId(id);
    setSelectedRecordName(name);
    setViewMode('summary');
    setSearchQuery('');
    initSummaries(id, 'application');
  };

  const handleStartupClick = (id: string, name: string) => {
    setSelectedRecordId(id);
    setSelectedRecordName(name);
    setViewMode('summary');
    setSearchQuery('');
    initSummaries(id, 'startup');
  };

  const handleMeetingClick = (id: string) => {
    setSelectedRecordId(id);
    setSelectedRecordName(id);
    setViewMode('summary');
    setSearchQuery('');
  };

  // --- Filtering ---

  const filteredApplications = applications.filter(app => {
    const q = searchQuery.toLowerCase();
    return (
      app.companyName.toLowerCase().includes(q) ||
      app.founderName.toLowerCase().includes(q) ||
      app.industry.toLowerCase().includes(q) ||
      app.status.toLowerCase().includes(q)
    );
  }).sort((a, b) => {
    const statusPriority = { pending: 0, rejected: 1, accepted: 2 };
    return statusPriority[a.status] - statusPriority[b.status];
  });

  const filteredStartups = startups.filter(startup => {
    const q = searchQuery.toLowerCase();
    const contextString = typeof startup.context === 'string'
      ? startup.context
      : JSON.stringify(startup.context);
    return startup.companyName.toLowerCase().includes(q) || contextString.toLowerCase().includes(q);
  });

  const filteredMeetings = meetings.filter(meeting => {
    const q = searchQuery.toLowerCase();
    return meeting.id.toLowerCase().includes(q) || meeting.vc_id.toLowerCase().includes(q);
  });

  // --- Content Render ---

  const renderContent = () => {
    if (viewMode === 'summary') {
      if (activeTab === Tab.MEETING && selectedRecordId) {
        const meeting = meetings.find(m => m.id === selectedRecordId);
        if (meeting) {
          const meetingBlocks: SummaryBlock[] = [
            { id: `summary-${meeting.id}`, title: "Meeting Summary", content: meeting.summary || "", previousContent: undefined },
            { id: `notes-${meeting.id}`, title: "VC Notes", content: meeting.vc_notes || "", previousContent: undefined }
          ];
          return (
            <SummaryView
              title={meeting.id}
              subtitle="Meeting & Notes"
              data={meetingBlocks}
              onBack={handleBackToDashboard}
              onSave={(blocks) => updateMeetingSummaries(selectedRecordId, blocks)}
              searchQuery={searchQuery}
            />
          );
        }
      }

      // For applications, include Q&A and status
      if (activeTab === Tab.APPLICATION && selectedRecordId) {
        const application = applications.find(app => app.id === selectedRecordId);
        if (application) {
          const currentSummaries = summaries[selectedRecordId] || [];
          return (
            <SummaryView
              title={selectedRecordName}
              subtitle="Due Diligence Notebook"
              data={currentSummaries}
              onBack={handleBackToDashboard}
              onSave={(blocks) => updateSummaries(selectedRecordId, blocks)}
              searchQuery={searchQuery}
              applicationData={application}
              onStatusChange={handleApplicationStatusChange}
            />
          );
        }
      }

      // For startups, include Q&A and pitch screening (no status)
      if (activeTab === Tab.STARTUP && selectedRecordId) {
        const startup = startups.find(s => s.id === selectedRecordId);
        if (startup) {
          const currentSummaries = summaries[selectedRecordId] || [];
          return (
            <SummaryView
              title={selectedRecordName}
              subtitle="Portfolio Management Notebook"
              data={currentSummaries}
              onBack={handleBackToDashboard}
              onSave={(blocks) => updateSummaries(selectedRecordId, blocks)}
              searchQuery={searchQuery}
              startupData={startup}
            />
          );
        }
      }

      const currentSummaries = summaries[selectedRecordId] || [];
      const subtitle = activeTab === Tab.APPLICATION ? "Due Diligence Notebook" : "Portfolio Management Notebook";

      return (
        <SummaryView
          title={selectedRecordName}
          subtitle={subtitle}
          data={currentSummaries}
          onBack={handleBackToDashboard}
          onSave={(blocks) => updateSummaries(selectedRecordId, blocks)}
          searchQuery={searchQuery}
        />
      );
    }

    switch (activeTab) {
      case Tab.APPLICATION:
        return <ApplicationTable data={filteredApplications} onNameClick={handleApplicationClick} onStatusChange={handleApplicationStatusChange} />;
      case Tab.STARTUP:
        return <StartupTable data={filteredStartups} onNameClick={handleStartupClick} />;
      case Tab.MEETING:
        return <MeetingTable data={filteredMeetings} onNameClick={handleMeetingClick} />;
      case Tab.FORMS:
        return <FormsPage onComplete={() => setActiveTab(Tab.APPLICATION)} />;
      case Tab.PITCH_SCREENING:
        return <PitchScreeningPage onComplete={() => setActiveTab(Tab.APPLICATION)} searchQuery={searchQuery} />;
      default:
        return null;
    }
  };

  const handleGlobalBack = () => {
    if (viewMode !== 'dashboard') {
      handleBackToDashboard();
    } else if (activeTab === Tab.FORMS || activeTab === Tab.PITCH_SCREENING) {
      setActiveTab(Tab.APPLICATION);
    }
  };

  const showBackButton = viewMode !== 'dashboard' || activeTab === Tab.FORMS || activeTab === Tab.PITCH_SCREENING;

  return (
    <DashboardLayout
      activeTab={activeTab}
      setActiveTab={handleTabChange}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      viewMode={viewMode}
      counts={{
        app: filteredApplications.length,
        startup: filteredStartups.length,
        meeting: filteredMeetings.length
      }}
      onBack={handleGlobalBack}
      showBackButton={showBackButton}
    >
      {renderContent()}
    </DashboardLayout>
  );
}