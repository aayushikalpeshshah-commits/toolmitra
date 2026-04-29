"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MOCK_TOOLS, Tool, useSession, ConditionCategory, REASON_CODES } from "../../lib/store";
import { ScanFace, CheckCircle, RefreshCcw, Camera, ShieldAlert, ArrowRight, ArrowLeft, FileText, UserCircle, Briefcase, TriangleAlert, Wrench } from "lucide-react";

type ReturnStep = "SELECT" | "BAY" | "SCANNING" | "RESULT" | "COMPLETE";

export default function ReturnPage() {
  const router = useRouter();
  const { currentProject, currentTask, currentUser, addTransaction, addTask } = useSession();
  
  const [step, setStep] = useState<ReturnStep>("SELECT");
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  
  // Traceability Result State
  const [confidence, setConfidence] = useState(0);
  const [wearScore, setWearScore] = useState(0);
  const [condCategory, setCondCategory] = useState<ConditionCategory>("Usable");
  const [wearStatus, setWearStatus] = useState("");
  const [returnTime, setReturnTime] = useState("");
  const [selectedReason, setSelectedReason] = useState<string>("");

  // Issued tools mock (simulating what the user currently has out)
  const issuedTools = MOCK_TOOLS.filter(t => t.id === "TL-001" || t.id === "TL-002");

  const startInspection = (tool: Tool) => {
    setSelectedTool(tool);
    setStep("BAY");
  };

  const simulateCameraScan = () => {
    setStep("SCANNING");
    
    // Simulate AI inference time
    setTimeout(() => {
      // Threshold-based wear algorithm
      const simulatedWear = Math.floor(Math.random() * 100);
      const simulatedConfidence = Math.floor(Math.random() * 30) + 70; // Range: 70-100%
      
      const timestamp = new Date().toLocaleString('en-IN');
      setReturnTime(timestamp);
      setWearScore(simulatedWear);
      setConfidence(simulatedConfidence);
      setSelectedReason("");

      // Primary Logic mapped to specified Wear bands
      if (simulatedConfidence < 85) {
        setCondCategory("Quarantine");
        setWearStatus("AI Confidence Low. Manual Supervisor Review Required.");
      } else {
        if (simulatedWear <= 20) {
          setCondCategory("Usable");
          setWearStatus("Usable. Optimal Condition.");
        } else if (simulatedWear <= 40) {
          setCondCategory("Usable");
          setWearStatus("Usable. Monitor Wear Rate.");
        } else if (simulatedWear <= 70) {
          setCondCategory("Regrind");
          setWearStatus("Maintenance Recommended: Regrind.");
        } else {
          setCondCategory("Reject");
          setWearStatus("Critical Wear: Scrap / Replace.");
        }
      }
      
      setStep("RESULT");
    }, 4500);
  };

  return (
    <div className="flex flex-col h-full gap-6">
      
      {/* Header */}
      <div className="flex items-center gap-6 kiosk-card py-4 border border-border">
         <button onClick={() => router.push("/dashboard")} className="btn-kiosk-secondary w-16 h-16 rounded-full flex-shrink-0">
           <ArrowLeft className="w-8 h-8" />
         </button>
         <div>
            <h1 className="text-3xl font-black uppercase tracking-wider text-primary">
              Return Tool & Traceability Inspection
            </h1>
            <p className="text-muted-foreground uppercase tracking-widest font-semibold mt-1">
              {step === "SELECT" && "Select Tool to Return"}
              {step === "BAY" && "Place Tool in Bay"}
              {step === "SCANNING" && "AI Wear Analysis & Logging"}
              {step === "RESULT" && "Review Traceability Report"}
              {step === "COMPLETE" && "Transaction Recorded"}
            </p>
         </div>
      </div>

      <div className="flex-1 bg-secondary/10 rounded-2xl border border-border/50 p-8 flex flex-col relative overflow-hidden">
        
        {step === "SELECT" && (
          <div className="grid grid-cols-2 gap-6 h-full content-start">
             {issuedTools.map(t => (
               <button 
                  key={t.id} 
                  onClick={() => startInspection(t)}
                  className="kiosk-card hover:bg-muted active:bg-secondary text-left flex flex-col justify-between min-h-[160px] border-primary/20"
               >
                 <div>
                   <span className="text-muted-foreground font-bold uppercase tracking-widest text-sm block mb-1">Checked Out</span>
                   <span className="text-2xl font-black uppercase tracking-wider">{t.id} - {t.name}</span>
                 </div>
                 <div className="text-primary mt-4 font-bold uppercase flex items-center gap-2 tracking-widest">
                   Begin Inspection <ArrowRight className="w-5 h-5" />
                 </div>
               </button>
             ))}
             {issuedTools.length === 0 && (
               <div className="col-span-2 text-center text-muted-foreground p-12">
                 <ScanFace className="w-20 h-20 mx-auto mb-4 opacity-50" />
                 <h2 className="text-2xl font-bold uppercase tracking-widest">No Active Checkouts Found</h2>
               </div>
             )}
          </div>
        )}

        {(step === "BAY" || step === "SCANNING") && (
          <div className="flex flex-col items-center justify-center flex-1 h-full space-y-8">
             <div className="relative w-full max-w-2xl aspect-video bg-black rounded-3xl border-8 border-card shadow-2xl overflow-hidden flex items-center justify-center">
                {/* [HARDWARE] CAMERA FEED INTEGRATION GOES HERE */}
                <Camera className="w-32 h-32 text-muted-foreground opacity-20 absolute" />
                <span className="absolute top-4 left-4 font-mono text-xs text-primary/70 uppercase tracking-widest">Live: Camera 1 - Bay A</span>

                {step === "SCANNING" && (
                  <>
                    <div className="absolute top-0 left-0 w-full h-[5px] bg-primary shadow-[0_0_20px_#3b82f6] animate-[translate-y_2s_ease-in-out_infinite]" />
                    <div className="absolute inset-x-8 inset-y-12 border-2 border-primary/40 -dashed animate-pulse rounded-lg" />
                    <div className="absolute font-mono text-primary text-xl font-bold bottom-8 px-4 py-2 bg-black/50 rounded backdrop-blur">
                      ANALYZING WEAR & GENERATING TRACE REPORT...
                    </div>
                  </>
                )}
             </div>

             {step === "BAY" && (
               <button 
                 onClick={simulateCameraScan}
                 className="btn-kiosk-primary px-16 py-6 text-2xl tracking-widest"
               >
                 TOOL IN BAY - START SCAN
               </button>
             )}
          </div>
        )}

        {step === "RESULT" && (
          <div className="flex flex-col h-full gap-6">
            
            {/* Traceability Details Header */}
            <div className="flex bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                
                {/* Image Placeholder */}
                <div className="w-64 bg-black relative flex items-center justify-center flex-shrink-0">
                  <Camera className="w-12 h-12 text-muted-foreground opacity-20" />
                  <div className="absolute bottom-2 left-2 text-[10px] font-mono text-primary/70">img_tx1003.jpg</div>
                  {condCategory !== "Usable" && (
                    <div className="absolute top-1/4 right-1/4 w-8 h-8 border-2 border-destructive rounded-full animate-ping" />
                  )}
                </div>

                <div className="flex-1 grid grid-cols-2 gap-x-8 gap-y-4 p-6">
                   <div>
                     <span className="text-xs text-muted-foreground uppercase font-black tracking-widest flex items-center gap-1 mb-1"><Wrench className="w-3 h-3"/> Tool Identity</span>
                     <p className="font-bold text-lg">{selectedTool?.id} - {selectedTool?.name}</p>
                   </div>
                   <div>
                     <span className="text-xs text-muted-foreground uppercase font-black tracking-widest flex items-center gap-1 mb-1"><UserCircle className="w-3 h-3"/> Operator</span>
                     <p className="font-bold text-lg">{currentUser?.name} ({currentUser?.id})</p>
                   </div>
                   <div>
                     <span className="text-xs text-muted-foreground uppercase font-black tracking-widest flex items-center gap-1 mb-1"><Briefcase className="w-3 h-3"/> Context (Work Order)</span>
                     <p className="font-bold text-lg truncate">{currentProject?.id} / {currentTask?.id}</p>
                   </div>
                   <div>
                     <span className="text-xs text-muted-foreground uppercase font-black tracking-widest flex items-center gap-1 mb-1"><FileText className="w-3 h-3"/> Timestamp</span>
                     <p className="font-bold text-lg font-mono">{returnTime}</p>
                   </div>
                </div>
            </div>

            {/* AI Verdict */}
            <div className={`rounded-xl p-8 flex items-center gap-8 ${
               condCategory === "Usable" ? "bg-green-500/10 border border-green-500/30 text-green-500" :
               condCategory === "Regrind" ? "bg-amber-500/10 border border-amber-500/30 text-amber-500" :
               condCategory === "Quarantine" ? "bg-purple-500/10 border border-purple-500/30 text-purple-400" :
               "bg-destructive/10 border border-destructive/30 text-destructive"
            }`}>
               
               {condCategory === "Usable" && <CheckCircle className="w-20 h-20" />}
               {condCategory === "Regrind" && <RefreshCcw className="w-20 h-20" />}
               {(condCategory === "Replace" || condCategory === "Reject") && <ShieldAlert className="w-20 h-20" />}
               {condCategory === "Quarantine" && <TriangleAlert className="w-20 h-20 animate-pulse" />}

               <div className="flex-1">
                 <h2 className="text-sm font-black uppercase tracking-widest opacity-80 mb-2">Condition Category</h2>
                 <h3 className="text-4xl font-black uppercase tracking-wider">{condCategory}</h3>
                 <p className="font-bold text-lg mt-2 opacity-90">{wearStatus}</p>
               </div>

               <div className="flex gap-12 pr-12">
                 <div className="text-center">
                   <h2 className="text-sm font-black uppercase tracking-widest opacity-80 mb-2">Wear Score</h2>
                   <span className="text-5xl font-black">{wearScore}%</span>
                 </div>
                 <div className={`text-center ${confidence < 85 ? "text-destructive blink" : ""}`}>
                   <h2 className="text-sm font-black uppercase tracking-widest opacity-80 mb-2">AI Confidence</h2>
                   <span className="text-5xl font-black">{confidence}%</span>
                 </div>
               </div>
            </div>

            {/* Reason Code Section (Mandatory if Quarantine) */}
            {condCategory === "Quarantine" && (
              <div className="border border-border p-6 rounded-xl bg-card/50">
                 <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-4">Operator Input Required: Select Suspected Reason</h3>
                 <div className="flex flex-wrap gap-3">
                   {REASON_CODES.slice(0, 8).map(rc => (
                     <button
                       key={rc}
                       onClick={() => setSelectedReason(rc)}
                       className={`px-4 py-2 font-bold uppercase tracking-widest text-sm rounded ${selectedReason === rc ? 'bg-primary text-primary-foreground' : 'bg-background border border-border text-muted-foreground hover:bg-muted'}`}
                     >
                       {rc}
                     </button>
                   ))}
                 </div>
              </div>
            )}

            <div className="mt-auto pt-4 flex gap-6">
              <button disabled={condCategory === "Quarantine" && !selectedReason} onClick={() => {
                 if (selectedTool && currentUser) {
                   const isQuarantine = condCategory === "Quarantine";
                   
                   addTransaction({
                     id: `TX-${Math.floor(Math.random() * 10000)}`,
                     toolId: selectedTool.id,
                     toolName: selectedTool.name,
                     userId: currentUser.id,
                     projectId: currentProject?.id || "N/A",
                     taskId: currentTask?.id || "N/A",
                     issueDate: new Date(Date.now() - 3600000).toISOString(),
                     returnDate: new Date().toISOString(),
                     wearStatus,
                     wearScore,
                     aiConfidence: confidence,
                     conditionCategory: condCategory,
                     imageCaptured: `/scans/${selectedTool.id}-scan.jpg`,
                     inspectionMethod: isQuarantine ? "Hybrid" : "AI",
                     approvalStatus: isQuarantine ? "Pending" : "Approved",
                     reasonCode: isQuarantine ? selectedReason : undefined,
                     quarantineReason: isQuarantine ? "AI Confidence Below 85% Threshold" : undefined
                   });
                   
                   if (!isQuarantine && condCategory !== "Usable" && currentProject) {
                      addTask({
                        id: `MNT-${Math.floor(Math.random() * 1000)}`,
                        projectId: currentProject.id,
                        name: `[${condCategory}] Inspect/Repair ${selectedTool.id}`,
                      });
                   }
                 }
                 setStep("COMPLETE");
              }} className="btn-kiosk-primary flex-1 py-6 text-2xl tracking-widest disabled:opacity-50 disabled:cursor-not-allowed">
                {condCategory === "Usable" ? "CONFIRM & RETURN TO STOCK" : 
                 condCategory === "Quarantine" ? "SUBMIT DIRECTLY TO QUARANTINE" :
                 "CONFIRM & ROUTE TO MAINTENANCE"}
              </button>
              <button onClick={() => setStep("SCANNING")} className="btn-kiosk-secondary w-32 py-6">
                RESCAN
              </button>
            </div>
          </div>
        )}

        {step === "COMPLETE" && (
          <div className="flex flex-col items-center justify-center space-y-8 flex-1 h-full">
            <div className="bg-green-500/10 text-green-500 p-8 rounded-full border-4 border-green-500/20 shadow-lg">
              <CheckCircle className="w-24 h-24" />
            </div>
            <h2 className="text-4xl font-black uppercase tracking-wider text-foreground">Transaction Audited & Logged</h2>
            <p className="text-xl font-bold uppercase tracking-widest text-muted-foreground">{selectedTool?.id} Traceability record sealed.</p>
            
            <button onClick={() => router.push("/dashboard")} className="btn-kiosk-secondary px-12 py-4 mt-8 flex items-center gap-4 text-xl">
              <ArrowLeft className="w-6 h-6" /> Back to Dashboard
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
