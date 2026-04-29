"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, MOCK_PROJECTS, MOCK_TOOLS, Project, Task, Tool } from "../../lib/store";
import { ArrowLeft, Search, Filter, Wrench } from "lucide-react";

export default function LibraryPage() {
  const router = useRouter();
  const { currentProject, currentTask, setProjectTask, currentUser, tasks } = useSession();
  const [step, setStep] = useState<"PROJECT" | "TASK" | "TOOLS">(
    currentProject && currentTask ? "TOOLS" : "PROJECT"
  );
  const [selectedProject, setSelectedProject] = useState<Project | null>(currentProject);

  const handleSelectProject = (p: Project) => {
    setSelectedProject(p);
    setStep("TASK");
  };

  const handleSelectTask = (t: Task) => {
    setProjectTask(selectedProject, t);
    setStep("TOOLS");
  };

  const handleIssueTool = (tool: Tool) => {
    router.push(`/dispense?toolId=${tool.id}`);
  };

  const goBack = () => {
    if (step === "TOOLS" && currentUser?.role !== "OPERATOR") {
      setStep("TASK");
    } else if (step === "TASK") {
      setStep("PROJECT");
    } else {
      router.push("/dashboard");
    }
  };

  // Mock filtering: In reality, tools would be strictly tied to tasks in the DB.
  // For Operators, we simulate only showing specific tools, for Managers we show all.
  const displayTools = currentUser?.role === "OPERATOR" 
    ? MOCK_TOOLS.filter(t => t.status === "Available" && (t.id === "TL-001" || t.id === "TL-002")) 
    : MOCK_TOOLS;

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center gap-6 kiosk-card p-6 border border-border">
        <button onClick={goBack} className="btn-kiosk-secondary w-16 h-16 rounded-full flex-shrink-0">
          <ArrowLeft className="w-8 h-8" />
        </button>
        <div>
          <h1 className="text-3xl font-black uppercase tracking-wider">
            {step === "PROJECT" ? "Select Project" : step === "TASK" ? "Select Task" : "Tool Library"}
          </h1>
          <p className="text-muted-foreground uppercase tracking-widest font-semibold mt-1">
            {step === "TOOLS" && currentProject && currentTask 
              ? `${currentProject.name} > ${currentTask.name}`
              : "Project Assignment Required"}
          </p>
        </div>

        {step === "TOOLS" && (
          <div className="ml-auto flex gap-4">
             <div className="relative">
               <Search className="w-6 h-6 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
               <input 
                 type="text" 
                 placeholder="Search tools..." 
                 className="bg-muted pl-14 pr-6 py-4 rounded-xl text-lg font-bold border-none outline-none focus:ring-2 focus:ring-primary w-64 uppercase"
               />
             </div>
             <button className="btn-kiosk-secondary w-16 !min-w-[64px]">
               <Filter className="w-6 h-6" />
             </button>
          </div>
        )}
      </div>

      <div className="flex-1 bg-secondary/10 rounded-2xl border border-border/50 p-8 overflow-y-auto">
        
        {step === "PROJECT" && (
          <div className="grid grid-cols-2 gap-6">
            {MOCK_PROJECTS.map(p => (
              <button 
                key={p.id} 
                onClick={() => handleSelectProject(p)}
                className="kiosk-card hover:bg-muted active:bg-secondary transition-all text-left flex flex-col justify-center min-h-[160px]"
              >
                <span className="text-muted-foreground font-bold uppercase tracking-widest text-sm mb-2">{p.id}</span>
                <span className="text-3xl font-black uppercase">{p.name}</span>
              </button>
            ))}
          </div>
        )}

        {step === "TASK" && (
          <div className="flex flex-col gap-6 w-full h-full">
            {!selectedProject ? (
              <div className="flex-1 border-2 border-dashed border-border rounded-xl flex items-center justify-center p-8 bg-muted/30 min-h-[300px]">
                <p className="text-muted-foreground text-xl font-semibold uppercase tracking-widest">Select a project first.</p>
              </div>
            ) : (
              (() => {
                const tasksForProject = Array.isArray(tasks) ? tasks.filter(t => t.projectId === selectedProject.id) : [];
                if (tasksForProject.length === 0) {
                  return (
                    <div className="flex-1 border-2 border-dashed border-border rounded-xl flex items-center justify-center p-8 bg-muted/30 min-h-[300px]">
                      <p className="text-muted-foreground text-xl font-semibold uppercase tracking-widest">No tasks available for this project.</p>
                    </div>
                  );
                }
                return (
                  <div className="grid grid-cols-2 gap-6 w-full">
                    {tasksForProject.map(t => (
                      <button 
                        key={t.id} 
                        onClick={() => handleSelectTask(t)}
                        className="kiosk-card hover:bg-muted active:bg-secondary transition-all text-left flex flex-col justify-center min-h-[160px]"
                      >
                        <span className="text-muted-foreground font-bold uppercase tracking-widest text-sm mb-2">{t.id}</span>
                        <span className="text-3xl font-black uppercase">{t.name}</span>
                      </button>
                    ))}
                  </div>
                );
              })()
            )}
          </div>
        )}

        {step === "TOOLS" && (
           <div className="grid grid-cols-3 gap-6">
             {displayTools.map(tool => (
               <div key={tool.id} className="kiosk-card flex flex-col space-y-4 relative overflow-hidden group">
                  {tool.status !== "Available" && (
                    <div className="absolute inset-0 bg-background/80 z-10 flex items-center justify-center backdrop-blur-sm">
                      <span className="bg-destructive text-destructive-foreground px-4 py-2 font-black uppercase tracking-widest rounded shadow-lg transform -rotate-12 text-xl">
                        {tool.status}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex justify-between items-start">
                    <div className="bg-muted p-4 rounded-xl">
                      <Wrench className="w-10 h-10 text-primary" />
                    </div>
                    <span className="text-sm font-bold bg-secondary px-3 py-1 rounded text-muted-foreground uppercase">{tool.category}</span>
                  </div>
                  
                  <div>
                    <h3 className="text-muted-foreground font-bold uppercase tracking-widest text-sm mb-1">{tool.id}</h3>
                    <h2 className="text-2xl font-black uppercase line-clamp-2">{tool.name}</h2>
                  </div>
                  
                  <div className="pt-4 border-t border-border mt-auto flex justify-between items-center">
                    <span className={`text-sm font-bold uppercase ${tool.condition === "Good" ? "text-green-500" : "text-amber-500"}`}>
                      {tool.condition}
                    </span>
                    <button 
                      onClick={() => handleIssueTool(tool)}
                      disabled={tool.status !== "Available"}
                      className="btn-kiosk-primary px-8 py-3 !min-h-[48px] text-lg disabled:opacity-50"
                    >
                      ISSUE
                    </button>
                  </div>
               </div>
             ))}
           </div>
        )}

      </div>
    </div>
  );
}
