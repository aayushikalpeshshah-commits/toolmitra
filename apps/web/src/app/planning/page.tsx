"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, MOCK_PROJECTS, MOCK_TOOLS } from "../../lib/store";
import { ArrowLeft, Clock, Filter, Plus, Calendar, AlertTriangle, Layers, Wrench, Camera } from "lucide-react";

export default function PlanningModule() {
  const router = useRouter();
  const { currentUser, tasks } = useSession();

  // Protect route
  if (currentUser?.role !== "MANAGER") {
    return (
      <div className="h-full flex flex-col items-center justify-center p-12">
        <AlertTriangle className="w-24 h-24 text-destructive mb-6" />
        <h1 className="text-3xl font-black uppercase">Unauthorized Access</h1>
        <button onClick={() => router.push("/dashboard")} className="btn-kiosk-secondary mt-8 px-8 py-4">Return</button>
      </div>
    );
  }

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
                Planning & Work Orders
              </h1>
              <p className="text-sm text-muted-foreground uppercase tracking-widest font-semibold mt-1">
                ProjectLibre Work Center Module
              </p>
           </div>
         </div>
         
         <div className="flex gap-4">
           <button className="btn-kiosk-secondary px-6 py-2 flex items-center gap-2 h-12 min-h-0 text-sm">
             <Filter className="w-5 h-5" /> Filter
           </button>
           <button className="btn-kiosk-primary px-6 py-2 flex items-center gap-2 h-12 min-h-0 text-sm">
             <Plus className="w-5 h-5" /> New Task
           </button>
         </div>
      </div>

      <div className="grid grid-cols-12 gap-6 flex-1 min-h-0">
        
        {/* Left Side: Task/WBS List */}
        <div className="col-span-5 flex flex-col gap-4 overflow-y-auto">
          {MOCK_PROJECTS.map(project => (
            <div key={project.id} className="kiosk-card bg-secondary/10 p-0 overflow-hidden flex flex-col border border-border">
               <div className="bg-secondary/40 px-6 py-4 border-b flex items-center justify-between">
                 <h2 className="font-black uppercase tracking-wider text-lg flex items-center gap-2">
                   <Layers className="w-5 h-5 text-primary" /> {project.name}
                 </h2>
                 <span className="text-xs bg-muted text-muted-foreground font-bold px-2 py-1 rounded">PRJ-{project.id}</span>
               </div>
               
               <div className="divide-y divide-border">
                 {tasks.filter(t => t.projectId === project.id).map((task, i) => (
                   <div key={task.id} className="p-4 hover:bg-muted/50 cursor-pointer transition-colors flex flex-col gap-2">
                     <div className="flex justify-between items-start">
                        <span className="font-bold uppercase tracking-widest text-sm text-muted-foreground">{task.id.startsWith("MNT") ? <span className="text-destructive font-black">{task.id}</span> : `TSK-${task.id}`}</span>
                        {i === 0 && !task.id.startsWith("MNT") && <span className="bg-amber-500/20 text-amber-500 text-[10px] uppercase font-black px-2 py-0.5 rounded">In Progress</span>}
                        {task.id.startsWith("MNT") && <span className="bg-destructive text-destructive-foreground text-[10px] uppercase font-black px-2 py-0.5 rounded shadow">Urgent</span>}
                     </div>
                     <span className={`text-lg font-bold ${task.id.startsWith("MNT") ? "text-destructive" : ""}`}>{task.name}</span>
                     
                     {task.id.startsWith("MNT") && (
                       <div className="mt-2 bg-background/50 border border-border p-3 rounded flex flex-col gap-2">
                         <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2"><AlertTriangle className="w-3 h-3"/> AI Generated Maintenance Request</span>
                       </div>
                     )}

                     {!task.id.startsWith("MNT") && (
                       <div className="flex gap-4 mt-2">
                         <span className="text-xs text-muted-foreground font-semibold flex items-center gap-1 uppercase tracking-widest">
                           <Wrench className="w-3 h-3" /> Tool Required
                         </span>
                       </div>
                     )}
                   </div>
                 ))}

                 {/* Mock Maintenance Task auto-generated from initial MOCK data */}
                 {project.id === "P1" && (
                   <div className="p-4 bg-destructive/5 hover:bg-destructive/10 cursor-pointer transition-colors flex flex-col gap-3 relative overflow-hidden">
                     <div className="absolute left-0 top-0 bottom-0 w-1 bg-destructive"></div>
                     <div className="flex justify-between items-start">
                        <span className="font-bold uppercase tracking-widest text-sm text-destructive flex items-center gap-2"><AlertTriangle className="w-4 h-4"/> MNT-102 (Generated)</span>
                        <span className="bg-destructive text-destructive-foreground text-[10px] uppercase font-black px-2 py-0.5 rounded shadow">Urgent</span>
                     </div>
                     <div>
                       <span className="text-lg font-bold block leading-tight">Calibration & Repair</span>
                       <span className="text-sm font-bold text-muted-foreground uppercase opacity-80">Torque Wrench 50Nm (TL-004)</span>
                     </div>
                     
                     <div className="mt-2 bg-background/50 border border-border p-3 rounded flex flex-col gap-2">
                       <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Traceability Evidence</span>
                       <div className="grid grid-cols-2 gap-2 text-xs">
                         <div className="flex flex-col"><span className="opacity-50">Origin</span><span className="font-mono">Ravi Kumar (U1)</span></div>
                         <div className="flex flex-col"><span className="opacity-50">AI Score</span><span className="text-amber-500 font-bold">Wear 68%</span></div>
                         <div className="flex flex-col"><span className="opacity-50">Timestamp</span><span className="font-mono">24 Apr 16:00</span></div>
                         <div className="mt-1">
                           <button className="bg-muted px-2 py-1 rounded text-[10px] uppercase font-bold flex items-center gap-1 hover:bg-secondary transition-colors"><Camera className="w-3 h-3" /> View Image</button>
                         </div>
                       </div>
                     </div>
                   </div>
                 )}
               </div>
            </div>
          ))}
        </div>

        {/* Right Side: Gantt/Timeline View */}
        <div className="col-span-7 bg-card rounded-2xl border border-border flex flex-col overflow-hidden relative">
           <div className="flex items-center justify-between p-6 border-b border-border bg-secondary/20">
             <div className="flex items-center gap-4">
               <Calendar className="w-6 h-6 text-primary" />
               <h3 className="font-black uppercase tracking-wider text-xl">Timeline Overview</h3>
             </div>
             
             <div className="flex gap-2">
                <button className="bg-secondary text-secondary-foreground px-4 py-1.5 rounded-l border border-border text-xs font-bold uppercase hover:bg-muted">Week</button>
                <button className="bg-primary text-primary-foreground px-4 py-1.5 rounded-r border border-primary text-xs font-bold uppercase">Month</button>
             </div>
           </div>

           {/* Timeline visualization mock */}
           <div className="flex-1 p-6 relative overflow-x-auto">
             
             {/* Simple Gantt Headers */}
             <div className="flex mb-4">
               <div className="w-32 flex-shrink-0"></div>
               <div className="flex-1 flex justify-between text-xs font-black text-muted-foreground tracking-widest uppercase">
                 <span>Apr 01</span>
                 <span>Apr 08</span>
                 <span>Apr 15</span>
                 <span>Apr 22</span>
                 <span>Apr 29</span>
               </div>
             </div>

             <div className="relative h-full space-y-8">
               {/* Vertical grid lines */}
               <div className="absolute top-0 bottom-0 left-32 right-0 flex justify-between pointer-events-none opacity-10">
                 <div className="w-px bg-foreground h-full" />
                 <div className="w-px bg-foreground h-full" />
                 <div className="w-px bg-foreground h-full" />
                 <div className="w-px bg-foreground h-full" />
                 <div className="w-px bg-foreground h-full" />
               </div>

               {/* Gantt Bar 1 */}
               <div className="flex items-center relative z-10">
                  <div className="w-32 font-bold text-sm tracking-wide truncate pr-4 text-muted-foreground uppercase">TSK-T1</div>
                  <div className="flex-1 relative h-10">
                     <div className="absolute left-[10%] w-[40%] h-full bg-primary/20 border-2 border-primary rounded-lg flex items-center px-4 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                       <span className="text-xs font-bold tracking-wider">Milling run</span>
                     </div>
                  </div>
               </div>

               {/* Gantt Bar 2 */}
               <div className="flex items-center relative z-10">
                  <div className="w-32 font-bold text-sm tracking-wide truncate pr-4 text-muted-foreground uppercase">TSK-T2</div>
                  <div className="flex-1 relative h-10">
                     <div className="absolute left-[45%] w-[30%] h-full bg-secondary border-2 border-border rounded-lg flex items-center px-4">
                       <span className="text-xs font-bold text-muted-foreground tracking-wider">Drilling</span>
                     </div>
                  </div>
               </div>

               {/* Gantt Bar 3 - Urgent Maintenance */}
               <div className="flex items-center relative z-10">
                  <div className="w-32 font-bold text-sm tracking-wide truncate pr-4 text-destructive uppercase">MNT-102</div>
                  <div className="flex-1 relative h-10">
                     <div className="absolute left-[50%] w-[15%] h-full bg-destructive border-2 border-destructive shadow-[0_0_15px_rgba(239,68,68,0.4)] rounded-lg flex items-center px-4">
                       <span className="text-xs font-black tracking-wider text-white">REPAIR</span>
                     </div>
                  </div>
               </div>

             </div>

           </div>
        </div>

      </div>
    </div>
  );
}
