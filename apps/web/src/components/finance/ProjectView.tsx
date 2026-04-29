import React from 'react';
import { Project, Transaction, Task } from '../../lib/store';
import { getPartSummariesForProject } from '../../lib/finance-utils';
import { CalculationPanel } from './CalculationPanel';
import { Settings2, ArrowLeft, Layers } from 'lucide-react';

interface ProjectViewProps {
  project: Project;
  transactions: Transaction[];
  tasks: Task[];
  onBack: () => void;
  onPartClick: (taskId: string) => void;
}

export function ProjectView({ project, transactions, tasks, onBack, onPartClick }: ProjectViewProps) {
  const partSummaries = getPartSummariesForProject(project.id, transactions, tasks);
  
  const totalProjectCost = partSummaries.reduce((sum, p) => sum + p.totalToolingCost, 0);
  const totalProjectParts = partSummaries.reduce((sum, p) => sum + p.quantityProduced, 0);
  const projectCPC = totalProjectParts > 0 ? totalProjectCost / totalProjectParts : 0;

  return (
    <div className="flex flex-col gap-6 animate-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-4 border-b border-border pb-4">
        <button onClick={onBack} className="p-2 hover:bg-secondary rounded-lg transition-colors">
          <ArrowLeft className="w-6 h-6 text-muted-foreground" />
        </button>
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider">{project.name}</h2>
          <p className="text-sm text-muted-foreground font-mono uppercase tracking-widest flex items-center gap-2">
            <Layers className="w-4 h-4"/> Project-Level CPC Analysis | {project.customer || 'Internal'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 kiosk-card p-6 bg-card/80 flex flex-col h-[600px]">
          <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
             <h3 className="text-xl font-bold uppercase tracking-wider flex items-center gap-2">
               <Settings2 className="text-primary w-5 h-5"/> Part / Component Breakdown
             </h3>
             <span className="text-xs text-muted-foreground uppercase tracking-widest bg-muted px-3 py-1 rounded-full">Click row to drill down</span>
          </div>
          
          <div className="overflow-auto flex-1 custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead className="bg-muted/50 text-muted-foreground font-bold uppercase tracking-widest text-xs sticky top-0 z-10">
                <tr>
                  <th className="p-4 border-b border-border">Part Name / Code</th>
                  <th className="p-4 border-b border-border text-center">Machine / Line</th>
                  <th className="p-4 border-b border-border text-center">Qty Produced</th>
                  <th className="p-4 border-b border-border text-center">Tools Used</th>
                  <th className="p-4 border-b border-border text-right">Part Tooling Cost</th>
                  <th className="p-4 border-b border-border text-right text-primary">Part CPC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {partSummaries.map(p => (
                  <tr 
                    key={p.taskId} 
                    onClick={() => onPartClick(p.taskId)}
                    className="hover:bg-primary/10 transition-colors cursor-pointer group"
                  >
                    <td className="p-4">
                      <div className="font-black group-hover:text-primary transition-colors">{p.taskName}</div>
                      <div className="text-xs text-muted-foreground font-mono">{p.partCode}</div>
                    </td>
                    <td className="p-4 text-center font-mono text-sm">{p.machineLine}</td>
                    <td className="p-4 text-center font-bold font-mono">{p.quantityProduced} <span className="text-xs text-muted-foreground font-sans block">/ {p.targetQuantity} target</span></td>
                    <td className="p-4 text-center font-bold">{p.toolsUsedCount}</td>
                    <td className="p-4 text-right font-mono font-bold">₹{p.totalToolingCost.toLocaleString()}</td>
                    <td className="p-4 text-right font-mono font-black text-primary">₹{p.partCPC.toFixed(2)}</td>
                  </tr>
                ))}
                {partSummaries.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">No parts or tasks recorded for this project yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="col-span-4 kiosk-card p-6 bg-secondary/10 flex flex-col">
           <h2 className="text-xl font-black uppercase tracking-wider mb-6 border-b border-border pb-4">Calculation Logic</h2>
           <CalculationPanel 
             title={`${project.id} - Avg Project CPC`}
             formula="Σ (Allocated Part Costs) / Σ (Total Project Quantity)"
             inputs={[
               { label: "Total Project Cost", value: `₹${totalProjectCost.toLocaleString()}` },
               { label: "Total Parts Produced", value: totalProjectParts.toLocaleString() }
             ]}
             result={{ label: "Project CPC", value: `₹${projectCPC.toFixed(2)}` }}
             note="Project CPC is an aggregate. Some highly complex parts within this project may have a higher individual CPC than the project average."
           />
           
           <div className="mt-8 border-t border-border pt-6">
             <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Cost Distribution by Part</h4>
             <div className="space-y-4">
                {partSummaries.sort((a,b) => b.totalToolingCost - a.totalToolingCost).map(p => (
                  <div key={p.taskId} className="flex flex-col gap-1">
                    <div className="flex justify-between text-sm font-semibold">
                      <span className="truncate pr-2">{p.taskName}</span>
                      <span className="font-mono">₹{p.totalToolingCost.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-primary h-full" 
                        style={{ width: `${totalProjectCost > 0 ? (p.totalToolingCost / totalProjectCost) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
