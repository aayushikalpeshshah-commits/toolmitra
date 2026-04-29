"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession, MOCK_TOOLS } from "../../lib/store";
import { Wrench, CheckCircle2, AlertTriangle, ArrowRight, Cog } from "lucide-react";

export default function DispensePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toolId = searchParams.get("toolId");
  const { currentProject, currentTask } = useSession();
  
  const [step, setStep] = useState<"LOCATING" | "DISPENSING" | "READY" | "DONE">("LOCATING");
  const tool = MOCK_TOOLS.find(t => t.id === toolId);

  useEffect(() => {
    // Simulate mechanical sequence
    if (step === "LOCATING") {
      const timer = setTimeout(() => setStep("DISPENSING"), 2000);
      return () => clearTimeout(timer);
    }
    if (step === "DISPENSING") {
      const timer = setTimeout(() => setStep("READY"), 3000);
      return () => clearTimeout(timer);
    }
  }, [step]);

  if (!tool) return null;

  return (
    <div className="flex flex-col h-full gap-8 max-w-4xl mx-auto py-12 justify-center">
      
      <div className="text-center space-y-4 mb-8">
        <h1 className="text-5xl font-black uppercase tracking-wider text-primary">
          {step === "LOCATING" && "Locating Tool..."}
          {step === "DISPENSING" && "Dispensing Tool..."}
          {step === "READY" && "Tool Ready for Pickup"}
          {step === "DONE" && "Transaction Complete"}
        </h1>
        <p className="text-xl text-muted-foreground uppercase tracking-widest font-bold">
          {tool.id} - {tool.name}
        </p>
        <div className="inline-flex gap-4 items-center bg-secondary/50 px-6 py-2 rounded-full border">
           <span className="font-bold text-muted-foreground uppercase text-sm">Project: {currentProject?.name}</span>
           <span className="text-muted-foreground">•</span>
           <span className="font-bold text-muted-foreground uppercase text-sm">Task: {currentTask?.name}</span>
        </div>
      </div>

      <div className="flex justify-center mb-12 relative">
         <div className="w-80 h-80 rounded-full border-8 border-border relative flex items-center justify-center bg-background shadow-2xl z-10 overflow-hidden">
            {step === "LOCATING" && <SearchAnimation />}
            {step === "DISPENSING" && <DispenseAnimation />}
            {(step === "READY" || step === "DONE") && (
              <div className="animate-in zoom-in duration-500">
                <Wrench className={`w-32 h-32 ${step === "DONE" ? "text-primary" : "text-green-500"}`} />
              </div>
            )}

            {/* Simulated Cabinet Overlay */}
            <div className="absolute inset-0 border-[16px] border-secondary mix-blend-overlay rounded-full pointer-events-none"></div>
         </div>
         {/* Drawer Graphic Below */}
         <div className={`absolute bottom-[-40px] left-1/2 -translate-x-1/2 w-64 h-32 bg-secondary rounded-b-3xl border-border border-b-8 shadow-inner transition-transform duration-1000 ${
            step === "READY" || step === "DONE" ? "translate-y-12 bg-primary/20" : ""
         }`}>
            <div className="w-24 h-4 bg-background/50 mx-auto mt-4 rounded-full"></div>
         </div>
      </div>

      {step === "READY" && (
        <div className="flex justify-center gap-6 mt-16 z-20">
          <button 
             onClick={() => setStep("DONE")}
             className="btn-kiosk-primary px-16 py-6 text-2xl flex gap-4 items-center shadow-[0_0_40px_rgba(59,130,246,0.3)]"
          >
            <CheckCircle2 className="w-8 h-8" />
            CONFIRM PICKUP
          </button>
          <button 
             className="btn-kiosk-destructive px-8 !bg-destructive/20 !text-destructive border border-destructive/50 flex gap-4 items-center"
          >
            <AlertTriangle className="w-6 h-6" />
            REPORT ISSUE
          </button>
        </div>
      )}

      {step === "DONE" && (
        <div className="flex flex-col items-center justify-center space-y-8 mt-16 z-20">
           <div className="bg-green-500/10 text-green-500 px-8 py-4 rounded-2xl border border-green-500/20 font-bold uppercase tracking-widest text-xl flex items-center gap-4">
              <CheckCircle2 className="w-8 h-8" /> Allocation Recorded
           </div>
           
           <button 
             onClick={() => router.push("/dashboard")}
             className="btn-kiosk-secondary px-12 py-4 flex gap-4 text-xl"
           >
              Return to Dashboard
              <ArrowRight className="w-6 h-6" />
           </button>
        </div>
      )}
      
      {/* Hardware Tags */}
      <div className="hidden">
        // [HARDWARE] Motor control sequence triggered here
        // [HARDWARE] Drawer sensor polling for open/close state
        // [API] Transaction POST sent to backend on confirm
      </div>
    </div>
  );
}

function SearchAnimation() {
  return (
    <div className="relative flex items-center justify-center w-full h-full">
      <div className="absolute w-[150%] h-[150%] border-4 border-dashed border-muted rounded-full animate-[spin_4s_linear_infinite]" />
      <div className="absolute w-[100%] h-[100%] border-4 border-dashed border-primary/50 rounded-full animate-[spin_3s_linear_infinite_reverse]" />
      <Cog className="w-20 h-20 text-muted-foreground animate-spin slow" />
    </div>
  );
}

function DispenseAnimation() {
  return (
    <div className="flex flex-col items-center">
       <div className="w-2 h-32 bg-primary/20 overflow-hidden relative">
          <div className="absolute top-0 w-full h-8 bg-primary animate-[translate-y_1s_ease-in-out_infinite]" />
       </div>
    </div>
  );
}
