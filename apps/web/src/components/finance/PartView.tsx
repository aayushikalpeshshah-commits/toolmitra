import React from 'react';
import { Task, Transaction } from '../../lib/store';
import { getToolContributionsForPart } from '../../lib/finance-utils';
import { CalculationPanel } from './CalculationPanel';
import { ArrowLeft, Box } from 'lucide-react';

interface PartViewProps {
  task: Task;
  transactions: Transaction[];
  onBack: () => void;
  onToolClick: (toolId: string) => void;
}

export function PartView({ task, transactions, onBack, onToolClick }: PartViewProps) {
  const toolContributions = getToolContributionsForPart(task.id, transactions);
  
  const totalPartCost = toolContributions.reduce((sum, t) => sum + t.costAllocated, 0);
  const partQuantity = transactions.find(t => t.taskId === task.id)?.partsProduced || task.targetQuantity; // Fallback for pure mock if no tx
  const actualPartsProduced = toolContributions.length > 0 
    ? transactions.filter(t => t.taskId === task.id).reduce((sum, t) => sum + t.partsProduced, 0)
    : 0;

  const partCPC = actualPartsProduced > 0 ? totalPartCost / actualPartsProduced : 0;

  return (
    <div className="flex flex-col gap-6 animate-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-4 border-b border-border pb-4">
        <button onClick={onBack} className="p-2 hover:bg-secondary rounded-lg transition-colors">
          <ArrowLeft className="w-6 h-6 text-muted-foreground" />
        </button>
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider">{task.name}</h2>
          <p className="text-sm text-muted-foreground font-mono uppercase tracking-widest flex items-center gap-2">
            <Box className="w-4 h-4"/> Part-Level Tool Apportionment | Code: {task.partCode} | Line: {task.machineLine}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 kiosk-card p-6 bg-card/80 flex flex-col h-[600px]">
           <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
             <h3 className="text-xl font-bold uppercase tracking-wider">Tool Cost Contribution</h3>
             <span className="text-xs text-muted-foreground uppercase tracking-widest bg-muted px-3 py-1 rounded-full">Click row for Tool Lifecycle</span>
          </div>

          <div className="overflow-auto flex-1 custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead className="bg-muted/50 text-muted-foreground font-bold uppercase tracking-widest text-xs sticky top-0 z-10">
                <tr>
                  <th className="p-4 border-b border-border">Tool Name</th>
                  <th className="p-4 border-b border-border text-center">Category / Strategy</th>
                  <th className="p-4 border-b border-border text-center">Usage/Issue Count</th>
                  <th className="p-4 border-b border-border text-center">Edges Consumed</th>
                  <th className="p-4 border-b border-border text-right">Cost Allocated</th>
                  <th className="p-4 border-b border-border text-right text-primary">CPC Contribution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {toolContributions.map(t => (
                  <tr 
                    key={t.toolId} 
                    onClick={() => onToolClick(t.toolId)}
                    className="hover:bg-primary/10 transition-colors cursor-pointer group"
                  >
                    <td className="p-4">
                      <div className="font-black group-hover:text-primary transition-colors">{t.toolName}</div>
                      <div className="text-xs text-muted-foreground font-mono">{t.toolId}</div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="font-semibold">{t.category}</div>
                      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{t.lifeStrategy.replace('_', ' ')}</div>
                    </td>
                    <td className="p-4 text-center font-bold font-mono">{t.issueCount} <span className="text-xs font-sans text-muted-foreground font-normal">uses</span></td>
                    <td className="p-4 text-center font-bold font-mono">{t.edgesConsumed} <span className="text-xs font-sans text-muted-foreground font-normal">/ {t.usableEdges}</span></td>
                    <td className="p-4 text-right font-mono font-bold text-amber-500">₹{t.costAllocated.toLocaleString()}</td>
                    <td className="p-4 text-right font-mono font-black text-primary">₹{t.cpcContribution.toFixed(2)}</td>
                  </tr>
                ))}
                {toolContributions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">No tool usage recorded for this part yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="col-span-4 kiosk-card p-6 bg-secondary/10 flex flex-col">
           <h2 className="text-xl font-black uppercase tracking-wider mb-6 border-b border-border pb-4">Calculation Logic</h2>
           <CalculationPanel 
             title={`${task.partCode} - CPC`}
             formula="Σ (Allocated Tool Costs) / (Total Actual Quantity Produced)"
             inputs={[
               { label: "Total Apportioned Cost", value: `₹${totalPartCost.toLocaleString()}` },
               { label: "Actual Parts Produced", value: actualPartsProduced.toLocaleString() }
             ]}
             result={{ label: "Part CPC", value: `₹${partCPC.toFixed(2)}` }}
             note="Tool cost is strictly apportioned based on edges consumed, regrinds, and percentage of tool life depleted during this specific work order."
           />

           <div className="mt-6 border-t border-border pt-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 flex justify-between">
                <span>Apportionment Logic Rule</span>
              </h4>
              <div className="bg-muted/50 p-4 rounded-xl border border-border/50 text-sm text-foreground/80 space-y-2">
                 <p><strong>Edge-Based:</strong> (Purchase Cost / Total Usable Edges) × Edges Consumed</p>
                 <p><strong>Cycle-Based:</strong> (Purchase Cost / Expected Life Cycles) × Actual Cycles</p>
                 <p><strong>Regrinds:</strong> Regrind cost is added to the tool's capital basis and amortized over remaining life.</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
