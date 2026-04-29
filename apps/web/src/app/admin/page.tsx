"use client";

import { useRouter } from "next/navigation";
import { useSession, MOCK_USERS, Transaction, MOCK_TOOLS } from "../../lib/store";
import { ArrowLeft, HardDrive, Shield, Users, ClipboardList, Camera, AlertTriangle, FileText, CheckCircle, RefreshCcw, X, History, Activity, ShieldAlert, ArrowRight } from "lucide-react";
import { useState } from "react";

export default function AdminPage() {
  const router = useRouter();
  // We may map over MOCK_TOOLS just for looking up specific data for the timeline
  const { currentUser, transactions, addTransaction } = useSession();
  const [activeTab, setActiveTab] = useState<"USERS" | "SYSTEM" | "LOGS" | "QUARANTINE">("LOGS");
  
  // Modals
  const [viewingEvidence, setViewingEvidence] = useState<Transaction | null>(null);
  const [viewingLifecycle, setViewingLifecycle] = useState<string | null>(null); // Tool ID

  // Protect route
  if (currentUser?.role !== "MANAGER") {
    return (
      <div className="h-full flex flex-col items-center justify-center p-12">
        <Shield className="w-24 h-24 text-destructive mb-6" />
        <h1 className="text-3xl font-black uppercase tracking-wider">Unauthorized Access</h1>
        <button onClick={() => router.push("/dashboard")} className="btn-kiosk-secondary mt-8 px-8 py-4">Return</button>
      </div>
    );
  }

  // Derived state
  const quarantineQueue = transactions.filter(t => t.approvalStatus === "Pending");
  const toolTimeline = viewingLifecycle ? [...transactions].filter(t => t.toolId === viewingLifecycle).reverse() : [];
  const selectedToolObj = viewingLifecycle ? MOCK_TOOLS.find(t => t.id === viewingLifecycle) : null;

  return (
    <div className="flex flex-col h-full gap-6">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-6 kiosk-card py-4 border border-border">
         <div className="flex items-center gap-6">
           <button onClick={() => router.push("/dashboard")} className="btn-kiosk-secondary w-14 h-14 rounded-full flex-shrink-0">
             <ArrowLeft className="w-6 h-6" />
           </button>
           <div>
              <h1 className="text-2xl font-black uppercase tracking-wider text-primary">
                System Administration
              </h1>
              <p className="text-sm text-muted-foreground uppercase tracking-widest font-semibold mt-1">
                Kiosk & Data Management
              </p>
           </div>
         </div>
         
         <div className="flex gap-2 p-1 bg-secondary rounded-xl font-bold uppercase tracking-widest text-sm">
           <button 
             onClick={() => setActiveTab("LOGS")}
             className={`px-6 py-3 rounded-lg flex items-center gap-2 ${activeTab === "LOGS" ? "bg-background shadow text-foreground" : "text-muted-foreground"}`}
           >
             <ClipboardList className="w-5 h-5" /> Traceability Logs
           </button>
           <button 
             onClick={() => setActiveTab("QUARANTINE")}
             className={`px-6 py-3 rounded-lg flex items-center gap-2 ${activeTab === "QUARANTINE" ? "bg-background shadow text-foreground" : "text-muted-foreground"}`}
           >
             <AlertTriangle className="w-5 h-5" /> Quarantine Review
             {quarantineQueue.length > 0 && (
               <span className="bg-destructive text-destructive-foreground px-2 py-0.5 rounded-full text-xs animate-pulse">
                 {quarantineQueue.length}
               </span>
             )}
           </button>
           <button 
             onClick={() => setActiveTab("USERS")}
             className={`px-6 py-3 rounded-lg flex items-center gap-2 ${activeTab === "USERS" ? "bg-background shadow text-foreground" : "text-muted-foreground"}`}
           >
             <Users className="w-5 h-5" /> Profiles
           </button>
           <button 
             onClick={() => setActiveTab("SYSTEM")}
             className={`px-6 py-3 rounded-lg flex items-center gap-2 ${activeTab === "SYSTEM" ? "bg-background shadow text-foreground" : "text-muted-foreground"}`}
           >
             <HardDrive className="w-5 h-5" /> Hardware
           </button>
         </div>
      </div>

      <div className="flex-1 kiosk-card p-0 flex flex-col overflow-hidden bg-secondary/10 relative">
        
        {activeTab === "LOGS" && (
           <div className="flex-1 overflow-x-auto overflow-y-auto w-full">
             <table className="w-full text-left whitespace-nowrap min-w-max">
               <thead className="bg-card text-muted-foreground font-black uppercase tracking-widest text-xs sticky top-0 border-b border-border z-10">
                 <tr>
                   <th className="p-4">Tx ID</th>
                   <th className="p-4">Tool Identity</th>
                   <th className="p-4">Operator</th>
                   <th className="p-4">Context (WO/Project)</th>
                   <th className="p-4">Timestamp (Issue/Ret)</th>
                   <th className="p-4">Inspection Result</th>
                   <th className="p-4 text-center">Image</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-border/50">
                 {transactions.map(tx => (
                   <tr key={tx.id} className="hover:bg-muted/50 transition-colors bg-background/50">
                     <td className="p-4 font-mono text-sm font-bold text-muted-foreground">{tx.id}</td>
                     <td className="p-4 cursor-pointer hover:text-primary group" onClick={() => setViewingLifecycle(tx.toolId)}>
                        <span className="font-black text-sm block group-hover:underline flex items-center gap-1">{tx.toolId} <History className="w-3 h-3"/></span>
                        <span className="text-xs text-muted-foreground">{tx.toolName}</span>
                     </td>
                     <td className="p-4 font-bold text-sm">
                       {MOCK_USERS.find(u => u.id === tx.userId)?.name || tx.userId}
                     </td>
                     <td className="p-4">
                       <span className="font-bold text-sm block">{tx.taskId}</span>
                       <span className="text-xs text-muted-foreground">{tx.projectId}</span>
                     </td>
                     <td className="p-4">
                       <div className="flex flex-col gap-1 text-xs font-mono">
                          <span className="text-green-500">Out: {new Date(tx.issueDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          {tx.returnDate ? (
                            <span className="text-primary">In: {new Date(tx.returnDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          ) : (
                            <span className="text-muted-foreground">In: Pending</span>
                          )}
                       </div>
                     </td>
                     <td className="p-4">
                       {tx.conditionCategory ? (
                         <div className="flex flex-col">
                           <span className={`px-2 py-0.5 rounded text-[10px] w-max font-black uppercase tracking-widest ${
                             tx.conditionCategory === 'Usable' ? 'bg-green-500/20 text-green-500' :
                             tx.conditionCategory === 'Regrind' ? 'bg-amber-500/20 text-amber-500' :
                             tx.conditionCategory === 'Quarantine' ? 'bg-purple-500/20 text-purple-400' :
                             'bg-destructive/20 text-destructive'
                           }`}>
                             {tx.conditionCategory} {tx.approvalStatus === 'Pending' && '(Manual Review)'}
                           </span>
                           <span className="text-xs text-muted-foreground font-bold mt-1">Wear: {tx.wearScore}%</span>
                         </div>
                       ) : <span className="text-xs text-muted-foreground italic">No return data</span>}
                     </td>
                     <td className="p-4 text-center">
                       {tx.imageCaptured ? (
                          <button onClick={() => setViewingEvidence(tx)} className="bg-card border border-border p-2 rounded hover:bg-primary/20 hover:text-primary transition-colors inline-block">
                             <Camera className="w-4 h-4" />
                          </button>
                       ) : (
                         <span className="text-muted-foreground opacity-50">-</span>
                       )}
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        )}

        {activeTab === "QUARANTINE" && (
           <div className="flex-1 overflow-x-auto overflow-y-auto p-6 bg-purple-500/5">
             <div className="flex items-center gap-4 mb-6">
                <AlertTriangle className="w-8 h-8 text-purple-400" />
                <div>
                  <h2 className="text-2xl font-black uppercase tracking-wider text-purple-400">Manual Supervisor Review Queue</h2>
                  <p className="text-sm text-muted-foreground uppercase font-bold tracking-widest">Tools awaiting decision due to low AI confidence or anomaly</p>
                </div>
             </div>

             {quarantineQueue.length === 0 ? (
               <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
                 <CheckCircle className="w-16 h-16 opacity-50 mb-4" />
                 <h3 className="text-xl font-bold uppercase tracking-widest opacity-80">Queue is Clear</h3>
               </div>
             ) : (
               <div className="grid gap-4">
                 {quarantineQueue.map(tx => (
                   <div key={tx.id} className="bg-card border border-purple-500/30 rounded-xl p-6 flex flex-wrap gap-6 items-center border-l-4 border-l-purple-500">
                     <div className="w-24 h-24 bg-black rounded shrink-0 relative flex items-center justify-center">
                        <Camera className="w-8 h-8 text-muted-foreground opacity-20" />
                     </div>
                     <div className="flex-1 min-w-[200px]">
                        <h4 className="font-black text-xl uppercase">{tx.toolId}</h4>
                        <p className="text-muted-foreground font-bold mb-2">{tx.toolName}</p>
                        <div className="flex gap-4 text-xs font-black uppercase tracking-widest text-muted-foreground">
                           <span className="flex items-center gap-1"><UserCircle className="w-4 h-4"/> {tx.userId}</span>
                           <span className="flex items-center gap-1"><FileText className="w-4 h-4"/> {tx.taskId}</span>
                        </div>
                     </div>
                     <div className="min-w-[150px]">
                        <span className="text-xs uppercase tracking-widest text-muted-foreground font-bold block mb-1">Reason code</span>
                        <span className="text-sm font-bold bg-background px-3 py-1 border border-border rounded">{tx.reasonCode}</span>
                     </div>
                     <div className="min-w-[150px] text-right">
                        <span className="text-xs uppercase tracking-widest text-muted-foreground font-bold block mb-1">AI Confidence</span>
                        <span className="text-2xl font-black text-destructive">{tx.aiConfidence}%</span>
                     </div>
                     <button 
                       onClick={() => setViewingEvidence(tx)}
                       className="btn-kiosk-primary shrink-0 px-8 py-4 whitespace-nowrap"
                     >
                       REVIEW EVIDENCE
                     </button>
                   </div>
                 ))}
               </div>
             )}
           </div>
        )}

        {/* Existing Tabs */}
        {activeTab === "USERS" && (
           <div className="flex-1 overflow-y-auto p-6">
             <div className="flex justify-between items-end border-b border-border pb-4 mb-6">
                <h2 className="text-xl font-black uppercase tracking-wider gap-2 flex items-center">
                  <Users className="w-6 h-6 text-primary" /> Active Personnel Profiles
                </h2>
             </div>
             <table className="w-full text-left bg-card rounded-xl overflow-hidden border border-border">
               <thead className="bg-muted text-muted-foreground font-black uppercase tracking-widest text-xs">
                 <tr>
                   <th className="p-4">ID</th>
                   <th className="p-4">Name</th>
                   <th className="p-4">Role</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-border">
                 {MOCK_USERS.map(u => (
                   <tr key={u.id}>
                     <td className="p-4 font-mono font-bold">{u.id}</td>
                     <td className="p-4 font-black">{u.name}</td>
                     <td className="p-4">{u.role}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        )}

        {activeTab === "SYSTEM" && (
           <div className="flex-1 p-8">
              <h2 className="text-xl font-black uppercase tracking-wider mb-4">Hardware & Sync</h2>
              <div className="bg-muted p-4 rounded-xl border border-border mb-4 font-mono text-sm">
                 <span className="font-black text-green-500">ACTIVE</span> // ERP_BRIDGE_X1_CONNECTED
              </div>
           </div>
        )}

      </div>

      {/* MODAL: Inspection Evidence Viewer */}
      {viewingEvidence && (
        <div className="absolute inset-0 z-50 bg-background/95 backdrop-blur flex items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-200">
           <div className="max-w-6xl w-full max-h-full overflow-y-auto kiosk-card border border-border flex flex-col shadow-2xl relative">
              <button 
                 onClick={() => setViewingEvidence(null)} 
                 className="absolute top-6 right-6 p-2 rounded-full bg-secondary hover:bg-muted text-muted-foreground hover:text-foreground transition-colors z-10"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="p-8 border-b border-border bg-card">
                 <h2 className="text-3xl font-black uppercase tracking-wider mb-2">Inspection Evidence Viewer</h2>
                 <p className="text-muted-foreground font-bold tracking-widest uppercase text-sm">Tx: {viewingEvidence.id} &bull; Timestamp: {new Date(viewingEvidence.returnDate || Date.now()).toLocaleString()}</p>
              </div>

              <div className="p-8 grid grid-cols-5 gap-8 flex-1">
                 <div className="col-span-3 bg-black rounded-xl border border-border shadow-inner relative flex items-center justify-center min-h-[400px]">
                    {/* Simulated High-Res Image View */}
                    <Camera className="w-24 h-24 text-muted-foreground opacity-10 absolute" />
                    <div className="absolute inset-x-8 inset-y-12 border border-primary/30 rounded border-dashed" />
                    {viewingEvidence.aiConfidence && viewingEvidence.aiConfidence < 85 && (
                      <div className="absolute bottom-4 left-4 bg-destructive/90 text-white font-mono text-xs px-2 py-1 rounded">
                        LOW CONFIDENCE {viewingEvidence.aiConfidence}% DETECTED
                      </div>
                    )}
                 </div>

                 <div className="col-span-2 flex flex-col gap-6">
                    <div className="grid grid-cols-2 gap-4">
                       <div className="bg-secondary p-4 rounded-lg">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block mb-1">Wear Score</span>
                          <span className="text-3xl font-black">{viewingEvidence.wearScore}%</span>
                       </div>
                       <div className="bg-secondary p-4 rounded-lg">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block mb-1">AI Recommendation</span>
                          <span className={`text-xl font-black uppercase ${
                             viewingEvidence.conditionCategory === 'Quarantine' ? 'text-purple-400' :
                             viewingEvidence.conditionCategory === 'Usable' ? 'text-green-500' : 'text-primary'
                          }`}>{viewingEvidence.conditionCategory}</span>
                       </div>
                    </div>

                    <div className="bg-card border border-border p-5 rounded-lg flex-1">
                       <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-4">Context & Operator Notes</h3>
                       <div className="space-y-3 font-bold text-sm">
                         <div className="flex justify-between border-b border-border pb-2"><span className="text-muted-foreground">Operator</span><span>{viewingEvidence.userId}</span></div>
                         <div className="flex justify-between border-b border-border pb-2"><span className="text-muted-foreground">Operation</span><span>{viewingEvidence.taskId}</span></div>
                         <div className="flex justify-between border-b border-border pb-2"><span className="text-muted-foreground">Quarantine Rsn</span><span>{viewingEvidence.quarantineReason || "N/A"}</span></div>
                         <div className="flex justify-between pb-2"><span className="text-muted-foreground">Reason Code</span><span className="text-primary">{viewingEvidence.reasonCode || "N/A"}</span></div>
                       </div>
                    </div>

                    {viewingEvidence.approvalStatus === "Pending" && (
                       <div className="space-y-4 pt-4 border-t border-border">
                          <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground text-center">Manager Decision Override</h3>
                          <div className="flex flex-col gap-3">
                             <button className="btn-kiosk-primary bg-green-600 hover:bg-green-700 w-full py-4 !text-lg" onClick={() => {
                                // In real app, we'd fire an updateTransaction mutation here.
                                // For now, close modal.
                                setViewingEvidence(null);
                             }}>RELEASE AS USABLE</button>
                             <button className="btn-kiosk-primary bg-amber-600 hover:bg-amber-700 w-full py-4 !text-lg" onClick={() => setViewingEvidence(null)}>FORCE REGRIND W/O</button>
                             <button className="btn-kiosk-primary bg-destructive hover:bg-destructive/80 text-white w-full py-4 !text-lg" onClick={() => setViewingEvidence(null)}>SCRAP / REJECT</button>
                          </div>
                       </div>
                    )}
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* MODAL: Tool Lifecycle Timeline */}
      {viewingLifecycle && (
        <div className="absolute inset-0 z-50 bg-background/95 backdrop-blur flex items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-200">
           <div className="max-w-4xl w-full h-full max-h-[90vh] flex flex-col kiosk-card relative border border-border shadow-2xl p-0 overflow-hidden">
              <button 
                 onClick={() => setViewingLifecycle(null)} 
                 className="absolute top-6 right-6 p-2 rounded-full bg-secondary hover:bg-muted text-muted-foreground hover:text-foreground transition-colors z-10"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="p-8 border-b border-border bg-secondary/30">
                 <div className="flex items-center gap-4 text-muted-foreground uppercase font-black tracking-widest text-sm mb-2">
                    <Activity className="w-5 h-5 text-primary" /> Lifecycle History Trace
                 </div>
                 <h2 className="text-3xl font-black uppercase tracking-wider">{viewingLifecycle}</h2>
                 <p className="text-primary font-bold mt-1 text-lg">{selectedToolObj?.name}</p>
                 
                 <div className="flex gap-8 mt-6">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block">Usage Cycles</span>
                      <span className="text-2xl font-black">{selectedToolObj?.lifecycleCount || toolTimeline.length}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block">Cost Allocation</span>
                      <span className="text-2xl font-black font-mono">₹{selectedToolObj?.costAllocated || 0}</span>
                    </div>
                 </div>
              </div>

              <div className="flex-1 overflow-y-auto p-8 bg-card/50">
                 <div className="relative pl-6 border-l-2 border-border ml-4 space-y-12">
                    {toolTimeline.map((tx, idx) => (
                      <div key={tx.id} className="relative">
                         <div className={`absolute -left-[35px] top-1 w-6 h-6 rounded-full border-4 border-background flex items-center justify-center ${
                            tx.conditionCategory === 'Usable' ? 'bg-green-500' :
                            tx.conditionCategory === 'Regrind' ? 'bg-amber-500' :
                            tx.conditionCategory === 'Quarantine' ? 'bg-purple-500' :
                            'bg-primary'
                         }`}></div>
                         
                         <div className="bg-background border border-border rounded-xl p-5 shadow-sm">
                            <div className="flex justify-between items-start mb-4">
                               <div>
                                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground border border-border px-2 py-0.5 rounded mr-2 inline-block">Tx: {tx.id}</span>
                                  <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded inline-block">{tx.taskId}</span>
                               </div>
                               <span className="text-xs font-mono font-bold text-muted-foreground">
                                  {new Date(tx.issueDate).toLocaleDateString()} {new Date(tx.issueDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                               </span>
                            </div>
                            
                            <p className="font-bold text-sm mb-3">Issued to <span className="text-primary">{tx.userId}</span> for <span className="text-foreground">{tx.projectId}</span></p>
                            
                            {tx.returnDate && (
                              <div className="bg-secondary/50 rounded p-4 flex flex-wrap gap-x-8 gap-y-4 text-sm mt-4 border border-border/50">
                                 <div>
                                   <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block mb-0.5">Return Status</span>
                                   <span className="font-bold uppercase tracking-wider">{tx.conditionCategory}</span>
                                 </div>
                                 <div>
                                   <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block mb-0.5">Wear</span>
                                   <span className="font-bold">{tx.wearScore}%</span>
                                 </div>
                                 {tx.reasonCode && (
                                   <div>
                                     <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block mb-0.5">Reason Code</span>
                                     <span className="font-bold">{tx.reasonCode}</span>
                                   </div>
                                 )}
                                 {tx.approvalStatus && (
                                   <div>
                                     <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block mb-0.5">Approval</span>
                                     <span className={`font-bold uppercase tracking-wider ${tx.approvalStatus === 'Pending' ? 'text-purple-400' : 'text-green-500'}`}>{tx.approvalStatus}</span>
                                   </div>
                                 )}
                              </div>
                            )}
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
}
