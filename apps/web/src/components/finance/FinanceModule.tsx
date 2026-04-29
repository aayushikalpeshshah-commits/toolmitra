import React, { useState } from 'react';
import { useSession } from '../../lib/store';
import { getProjectSummaries } from '../../lib/finance-utils';
import { OverviewView } from './OverviewView';
import { ProjectView } from './ProjectView';
import { PartView } from './PartView';
import { ToolLifecycleView } from './ToolLifecycleView';
import { ChevronRight, Home } from 'lucide-react';

type ViewState = 'overview' | 'project' | 'part' | 'tool';

export function FinanceModule() {
  const { transactions, tasks } = useSession();
  
  const [view, setView] = useState<ViewState>('overview');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);

  const projectSummaries = getProjectSummaries(transactions);
  // Add a base mock spend for the overall dashboard if needed
  const totalSpend = projectSummaries.reduce((sum, p) => sum + p.totalAllocatedCost, 0) + 158200;

  const handleProjectClick = (projectId: string) => {
    setSelectedProjectId(projectId);
    setView('project');
  };

  const handlePartClick = (taskId: string) => {
    setSelectedTaskId(taskId);
    setView('part');
  };

  const handleToolClick = (toolId: string) => {
    setSelectedToolId(toolId);
    setView('tool');
  };

  const handleBackToOverview = () => {
    setSelectedProjectId(null);
    setSelectedTaskId(null);
    setSelectedToolId(null);
    setView('overview');
  };

  const handleBackToProject = () => {
    setSelectedTaskId(null);
    setSelectedToolId(null);
    setView('project');
  };

  const handleBackToPart = () => {
    setSelectedToolId(null);
    setView('part');
  };

  return (
    <div className="flex flex-col h-full gap-6">
      {/* Breadcrumb Navigation */}
      <div className="kiosk-card bg-secondary/30 p-4 rounded-xl border border-border flex items-center gap-2 text-sm uppercase tracking-widest font-bold text-muted-foreground">
        <button 
          onClick={handleBackToOverview}
          className={`flex items-center gap-2 hover:text-primary transition-colors ${view === 'overview' ? 'text-primary' : ''}`}
        >
          <Home className="w-4 h-4" /> Finance Overview
        </button>

        {selectedProjectId && (
          <>
            <ChevronRight className="w-4 h-4" />
            <button 
              onClick={handleBackToProject}
              className={`hover:text-primary transition-colors ${view === 'project' ? 'text-primary' : ''}`}
            >
              Project {selectedProjectId}
            </button>
          </>
        )}

        {selectedTaskId && (
          <>
            <ChevronRight className="w-4 h-4" />
            <button 
              onClick={handleBackToPart}
              className={`hover:text-primary transition-colors ${view === 'part' ? 'text-primary' : ''}`}
            >
              Part {selectedTaskId}
            </button>
          </>
        )}

        {selectedToolId && (
          <>
            <ChevronRight className="w-4 h-4" />
            <span className="text-primary">Tool {selectedToolId}</span>
          </>
        )}
      </div>

      {/* Main View Area */}
      <div className="flex-1">
        {view === 'overview' && (
          <OverviewView 
            summaries={projectSummaries} 
            totalSpend={totalSpend}
            onProjectClick={handleProjectClick} 
          />
        )}
        
        {view === 'project' && selectedProjectId && (
          <ProjectView 
            project={{ id: selectedProjectId, name: projectSummaries.find(p => p.projectId === selectedProjectId)?.projectName || 'Unknown', status: 'ACTIVE' }}
            transactions={transactions}
            tasks={tasks}
            onBack={handleBackToOverview}
            onPartClick={handlePartClick}
          />
        )}

        {view === 'part' && selectedTaskId && (
          <PartView 
            task={tasks.find(t => t.id === selectedTaskId) || { id: selectedTaskId, name: 'Unknown', projectId: selectedProjectId!, partCode: 'UNK', machineLine: 'UNK', targetQuantity: 0 }}
            transactions={transactions}
            onBack={handleBackToProject}
            onToolClick={handleToolClick}
          />
        )}

        {view === 'tool' && selectedToolId && (
          <ToolLifecycleView 
            toolId={selectedToolId}
            transactions={transactions}
            onBack={handleBackToPart}
          />
        )}
      </div>
    </div>
  );
}
