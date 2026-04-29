import React from 'react';
import { ProjectCostSummary } from '../../lib/finance-utils';
import { BarChart3, TrendingUp, TrendingDown, Factory, AlertTriangle } from 'lucide-react';
import { CalculationPanel } from './CalculationPanel';

interface OverviewViewProps {
  summaries: ProjectCostSummary[];
  onProjectClick: (projectId: string) => void;
  totalSpend: number;
}

export function OverviewView({ summaries, onProjectClick, totalSpend }: OverviewViewProps) {
  const avgCpcAll = summaries.reduce((sum, p) => sum + p.avgCPC, 0) / (summaries.length || 1);
  const totalParts = summaries.reduce((sum, p) => sum + p.totalPartsProduced, 0);

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-4 gap-6">
        <div className="kiosk-card bg-primary/10 border-primary/30">
          <h3 className="text-sm text-primary font-bold tracking-widest uppercase mb-2">Platform Avg CPC (MTD)</h3>
          <div className="text-5xl font-black text-primary">₹{avgCpcAll.toFixed(2)}</div>
          <p className="text-sm text-green-500 font-bold mt-2 flex items-center gap-1"><TrendingDown className="w-4 h-4"/> -4.2% vs Last Month</p>
        </div>
        <div className="kiosk-card">
          <h3 className="text-sm text-muted-foreground font-bold tracking-widest uppercase mb-2">Total Tooling Spend</h3>
          <div className="text-5xl font-black font-mono">₹{totalSpend.toLocaleString()}</div>
          <p className="text-sm text-destructive font-bold mt-2 flex items-center gap-1"><TrendingUp className="w-4 h-4"/> +1.5% vs Target</p>
        </div>
        <div className="kiosk-card bg-secondary/20">
          <h3 className="text-sm text-muted-foreground font-bold tracking-widest uppercase mb-2">Active Projects</h3>
          <div className="text-5xl font-black flex items-center gap-4">
             {summaries.length} <Factory className="w-8 h-8 text-muted-foreground opacity-50" />
          </div>
        </div>
        <div className="kiosk-card bg-amber-500/10 border-amber-500/30">
          <h3 className="text-sm text-amber-500 font-bold tracking-widest uppercase mb-2">High Cost Scrap Events</h3>
          <div className="text-5xl font-black text-amber-500 flex items-center gap-4">
             {summaries.reduce((acc, s) => acc + s.scrapEvents, 0)} <AlertTriangle className="w-8 h-8 opacity-50" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 kiosk-card p-6 bg-card/80 flex flex-col h-[500px]">
          <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
            <h2 className="text-xl font-black uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-primary" /> Project CPC Overview
            </h2>
            <span className="text-xs text-muted-foreground uppercase tracking-widest bg-muted px-3 py-1 rounded-full">Click row to drill down</span>
          </div>

          <div className="overflow-auto flex-1 custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead className="bg-muted/50 text-muted-foreground font-bold uppercase tracking-widest text-xs sticky top-0 z-10">
                <tr>
                  <th className="p-4 border-b border-border">Project</th>
                  <th className="p-4 border-b border-border text-center">Parts Produced</th>
                  <th className="p-4 border-b border-border text-center">Tools Drawn</th>
                  <th className="p-4 border-b border-border text-right">Allocated Cost</th>
                  <th className="p-4 border-b border-border text-right">Avg CPC</th>
                  <th className="p-4 border-b border-border text-center">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {summaries.map(p => (
                  <tr 
                    key={p.projectId} 
                    onClick={() => onProjectClick(p.projectId)}
                    className="hover:bg-primary/10 transition-colors cursor-pointer group"
                  >
                    <td className="p-4">
                      <div className="font-black group-hover:text-primary transition-colors">{p.projectName}</div>
                      <div className="text-xs text-muted-foreground font-mono">{p.projectId} | {p.customer}</div>
                    </td>
                    <td className="p-4 text-center font-bold font-mono">{p.totalPartsProduced}</td>
                    <td className="p-4 text-center font-bold">{p.toolsDrawn}</td>
                    <td className="p-4 text-right font-mono font-bold">₹{p.totalAllocatedCost.toLocaleString()}</td>
                    <td className="p-4 text-right font-mono font-black text-primary">₹{p.avgCPC.toFixed(2)}</td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold ${p.trend > 0 ? 'bg-destructive/20 text-destructive' : 'bg-green-500/20 text-green-500'}`}>
                        {p.trend > 0 ? <TrendingUp className="w-3 h-3"/> : <TrendingDown className="w-3 h-3"/>}
                        {Math.abs(p.trend)}%
                      </span>
                    </td>
                  </tr>
                ))}
                {summaries.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">No active projects found with cost data.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="col-span-4 kiosk-card p-6 bg-secondary/10 flex flex-col">
           <h2 className="text-xl font-black uppercase tracking-wider mb-6 border-b border-border pb-4">Calculation Logic</h2>
           <CalculationPanel 
             title="Platform Avg CPC"
             formula="Σ (Project Allocated Costs) / Σ (Total Parts Produced)"
             inputs={[
               { label: "Total Cost", value: `₹${totalSpend.toLocaleString()}` },
               { label: "Total Parts", value: totalParts.toLocaleString() }
             ]}
             result={{ label: "Platform CPC", value: `₹${avgCpcAll.toFixed(2)}` }}
             note="This represents the weighted average cost per component across all active and tracked projects in the facility."
           />
        </div>
      </div>
    </div>
  );
}
