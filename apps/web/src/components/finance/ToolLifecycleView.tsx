import React from 'react';
import { Transaction } from '../../lib/store';
import { getToolLifecycleHistory } from '../../lib/finance-utils';
import { CalculationPanel } from './CalculationPanel';
import { ArrowLeft, Wrench, Calendar, Scissors, Activity } from 'lucide-react';

interface ToolLifecycleViewProps {
  toolId: string;
  transactions: Transaction[];
  onBack: () => void;
}

export function ToolLifecycleView({ toolId, transactions, onBack }: ToolLifecycleViewProps) {
  const lifecycleData = getToolLifecycleHistory(toolId, transactions);
  const tool = lifecycleData.tool;

  if (!tool) {
    return (
      <div className="p-8 text-center text-muted-foreground animate-in fade-in">
        <ArrowLeft className="w-8 h-8 mx-auto mb-4 cursor-pointer" onClick={onBack} />
        <p>Tool not found in master database.</p>
      </div>
    );
  }

  const consumptionPercentage = (tool.purchaseCost > 0) 
    ? (lifecycleData.totalAllocated / tool.purchaseCost) * 100 
    : 0;

  return (
    <div className="flex flex-col gap-6 animate-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-4 border-b border-border pb-4">
        <button onClick={onBack} className="p-2 hover:bg-secondary rounded-lg transition-colors">
          <ArrowLeft className="w-6 h-6 text-muted-foreground" />
        </button>
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider">{tool.name}</h2>
          <p className="text-sm text-muted-foreground font-mono uppercase tracking-widest flex items-center gap-2">
            <Wrench className="w-4 h-4"/> ID: {tool.id} | Category: {tool.category} | Strategy: {tool.lifeStrategy.replace('_', ' ')}
          </p>
        </div>
      </div>

      {/* Top Overview Cards */}
      <div className="grid grid-cols-4 gap-6">
        <div className="kiosk-card p-6 border-l-4 border-l-primary/50">
           <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Purchase Cost</p>
           <p className="text-3xl font-black font-mono">₹{tool.purchaseCost.toLocaleString()}</p>
        </div>
        <div className="kiosk-card p-6 border-l-4 border-l-amber-500/50">
           <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Total Cost Allocated</p>
           <p className="text-3xl font-black font-mono text-amber-500">₹{lifecycleData.totalAllocated.toLocaleString()}</p>
        </div>
        <div className="kiosk-card p-6 border-l-4 border-l-green-500/50">
           <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Edges Consumed / Total</p>
           <p className="text-3xl font-black font-mono text-green-500">{lifecycleData.totalEdgesConsumed} / {tool.usableEdges}</p>
        </div>
        <div className="kiosk-card p-6 bg-secondary/20">
           <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Capital Depletion</p>
           <div className="flex items-center gap-4 mt-2">
              <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                <div 
                  className={`h-full ${consumptionPercentage > 90 ? 'bg-destructive' : 'bg-primary'}`} 
                  style={{ width: `${Math.min(100, consumptionPercentage)}%` }}
                ></div>
              </div>
              <span className="font-mono font-black text-xl">{consumptionPercentage.toFixed(0)}%</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 kiosk-card p-6 bg-card/80 flex flex-col h-[500px]">
           <h3 className="text-xl font-bold uppercase tracking-wider mb-6 border-b border-border pb-4 flex items-center gap-2">
             <Calendar className="text-primary w-5 h-5"/> Tool Usage & Allocation Timeline
           </h3>

          <div className="overflow-auto flex-1 custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead className="bg-muted/50 text-muted-foreground font-bold uppercase tracking-widest text-xs sticky top-0 z-10">
                <tr>
                  <th className="p-4 border-b border-border">Date (Issue)</th>
                  <th className="p-4 border-b border-border text-center">Project / Task</th>
                  <th className="p-4 border-b border-border text-center">Event Type</th>
                  <th className="p-4 border-b border-border text-center">Edges</th>
                  <th className="p-4 border-b border-border text-center">Wear %</th>
                  <th className="p-4 border-b border-border text-right text-primary">Cost Split</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {lifecycleData.history.map(h => (
                  <tr key={h.txId} className="hover:bg-primary/5 transition-colors">
                    <td className="p-4 font-mono text-sm">{new Date(h.date).toLocaleDateString()}</td>
                    <td className="p-4 text-center">
                      <div className="font-semibold text-sm">{h.projectId}</div>
                      <div className="text-xs text-muted-foreground font-mono">{h.taskId}</div>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${
                        h.action === 'Replace' || h.action === 'Reject' ? 'bg-destructive/20 text-destructive' :
                        h.action === 'Regrind' ? 'bg-amber-500/20 text-amber-500' :
                        'bg-green-500/20 text-green-500'
                      }`}>
                        {h.action}
                      </span>
                    </td>
                    <td className="p-4 text-center font-bold font-mono">{h.edgesConsumed}</td>
                    <td className="p-4 text-center font-bold font-mono">
                      {h.wearScore ? `${h.wearScore}%` : '-'}
                    </td>
                    <td className="p-4 text-right font-mono font-black text-amber-500">₹{h.allocatedCost.toLocaleString()}</td>
                  </tr>
                ))}
                {lifecycleData.history.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">No transaction history found for this tool.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="col-span-4 kiosk-card p-6 bg-secondary/10 flex flex-col">
           <h2 className="text-xl font-black uppercase tracking-wider mb-6 border-b border-border pb-4">Allocation Rule</h2>
           <CalculationPanel 
             title={`${tool.lifeStrategy.replace('_', ' ')} Costing`}
             formula={tool.lifeStrategy === 'EDGE_BASED' 
               ? "Tool Cost / Total Edges = Cost Per Edge"
               : "Tool Cost / Expected Cycles = Cost Per Cycle"}
             inputs={[
               { label: "Purchase Cost", value: `₹${tool.purchaseCost.toLocaleString()}` },
               { label: tool.lifeStrategy === 'EDGE_BASED' ? "Usable Edges" : "Est. Cycles", value: tool.usableEdges.toString() },
               { label: "Regrind Offset", value: `₹${tool.regrindCost.toLocaleString()}` }
             ]}
             result={{ 
               label: tool.lifeStrategy === 'EDGE_BASED' ? "Cost per Edge" : "Base Allocation Rate", 
               value: tool.usableEdges > 0 ? `₹${(tool.purchaseCost / tool.usableEdges).toFixed(2)}` : 'N/A' 
             }}
             note="This base rate is applied against the actual edges or cycles consumed in each transaction to calculate the exact cost split across different projects."
           />

           <div className="mt-6 flex flex-col gap-4">
             <div className="bg-muted p-4 rounded-xl border border-border/50 flex items-center gap-4">
               <Scissors className="w-6 h-6 text-muted-foreground" />
               <div>
                 <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Total Edges Consumed</p>
                 <p className="font-mono font-bold text-lg">{lifecycleData.totalEdgesConsumed}</p>
               </div>
             </div>
             <div className="bg-muted p-4 rounded-xl border border-border/50 flex items-center gap-4">
               <Activity className="w-6 h-6 text-muted-foreground" />
               <div>
                 <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Total Parts Machined</p>
                 <p className="font-mono font-bold text-lg">
                   {lifecycleData.history.reduce((sum, h) => sum + h.partsProduced, 0).toLocaleString()}
                 </p>
               </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
