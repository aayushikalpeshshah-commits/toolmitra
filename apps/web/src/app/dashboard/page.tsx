"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, MOCK_TOOLS, MOCK_PROJECTS } from "../../lib/store";
import { Wrench, ShieldAlert, LogOut, ArrowRight, UserCircle, Briefcase, Settings, CalendarDays, Activity } from "lucide-react";
import { FinanceModule } from "../../components/finance/FinanceModule";

export default function DashboardPage() {
  const router = useRouter();
  const { currentUser, logout, currentProject, currentTask, transactions, tasks } = useSession();

  // Kiosk auto-logout effect (idle timer simulation could be here)
  useEffect(() => {
    if (!currentUser) {
      router.push("/");
    }
  }, [currentUser, router]);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  if (!currentUser) return null;

  // Derived Manager Metrics
  const quarantineCount = transactions.filter(t => t.approvalStatus === "Pending").length;
  const maintenanceCount = tasks.filter(t => t.name.startsWith("[Regrind]") || t.name.startsWith("[Replace]") || t.name.includes("Repair")).length + 2; // +2 for mock 
  const activeToolsCount = MOCK_TOOLS.filter(t => t.status === "Available").length;

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Dashboard Header */}
      <div className="flex items-center justify-between kiosk-card bg-secondary/30 p-6 rounded-2xl border border-border">
        <div className="flex items-center gap-6">
          <div className="bg-primary/20 p-4 rounded-full">
            <UserCircle className="w-12 h-12 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-black uppercase tracking-wider">{currentUser.name}</h1>
            <p className="text-muted-foreground uppercase tracking-widest text-lg font-semibold flex items-center gap-2">
              <span className="text-foreground">{currentUser.role}</span> | {currentUser.department}
            </p>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="btn-kiosk-destructive px-8 flex flex-row gap-3 py-4"
        >
          <LogOut className="w-6 h-6" />
          <span className="text-xl">LOGOUT</span>
        </button>
      </div>

      <div className="flex-1">
        
        {/* OPERATOR VIEW */}
        {currentUser.role === "OPERATOR" && (
          <div className="grid gap-6 md:grid-cols-12 h-full">
            <div className="col-span-8 kiosk-card flex flex-col space-y-6">
              <h2 className="text-2xl font-bold uppercase tracking-wider flex items-center gap-2">
                <Briefcase className="text-primary" /> Active Assignments
              </h2>
              
              {currentProject ? (
                 <div className="bg-muted p-6 rounded-xl border">
                    <p className="text-sm text-muted-foreground uppercase tracking-widest mb-1">Current Project</p>
                    <h3 className="text-2xl font-black mb-4">{currentProject.name}</h3>
                    <p className="text-sm text-muted-foreground uppercase tracking-widest mb-1">Current Task</p>
                    <h4 className="text-xl font-bold text-primary">{currentTask?.name}</h4>
                 </div>
              ) : (
                <div className="flex-1 border-2 border-dashed border-border rounded-xl flex items-center justify-center p-8 bg-muted/30">
                  <p className="text-muted-foreground text-xl font-semibold uppercase tracking-widest">No active task assigned.</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mt-auto">
                <button onClick={() => router.push("/library")} className="btn-kiosk-primary h-32 flex-col gap-3">
                  <Wrench className="w-10 h-10" />
                  <span className="text-2xl tracking-wider">ISSUE TOOL</span>
                </button>
                <button onClick={() => router.push("/return")} className="btn-kiosk-secondary h-32 flex-col gap-3">
                  <ArrowRight className="w-10 h-10 transform rotate-180" />
                  <span className="text-2xl tracking-wider">RETURN TOOL</span>
                </button>
              </div>
            </div>

            <div className="col-span-4 kiosk-card flex flex-col space-y-6 bg-secondary/10">
               <h2 className="text-2xl font-bold uppercase tracking-wider">My Tools</h2>
               <div className="flex-1 flex items-center justify-center border-t border-border pt-4">
                  <div className="text-center group cursor-pointer hover:bg-muted p-6 rounded-xl transition-colors">
                    <Activity className="w-16 h-16 text-primary mx-auto mb-4 group-hover:scale-110 transition-transform" />
                    <p className="text-foreground font-black text-2xl uppercase tracking-widest">1 Tool Held</p>
                    <p className="text-muted-foreground font-bold text-sm mt-2">Torque Wrench 1/2 Sq Dr</p>
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* MANAGER VIEW */}
        {currentUser.role === "MANAGER" && (
          <div className="grid gap-6 md:grid-cols-12 h-full">
            <div className="col-span-12 grid grid-cols-4 gap-6 h-[160px]">
              <div className="kiosk-card bg-purple-500/10 border-purple-500/20">
                <h3 className="text-sm text-purple-400 font-bold tracking-widest uppercase mb-2">Pending Manual Review</h3>
                <div className="text-5xl font-black text-purple-400">{quarantineCount}</div>
              </div>
              <div className="kiosk-card">
                <h3 className="text-sm text-muted-foreground font-bold tracking-widest uppercase mb-2">Active Tools Ready</h3>
                <div className="text-5xl font-black text-green-500">{activeToolsCount}</div>
              </div>
              <div className="kiosk-card bg-primary/5 border-primary/20">
                <h3 className="text-sm text-primary font-bold tracking-widest uppercase mb-2">Total Issue Tx (MTD)</h3>
                <div className="text-5xl font-black">{transactions.length + 84}</div>
              </div>
              <div className="kiosk-card bg-amber-500/10 border-amber-500/20">
                <h3 className="text-sm text-amber-500 font-bold tracking-widest uppercase mb-2">Pending Maintenance</h3>
                <div className="text-5xl font-black text-amber-500">{maintenanceCount}</div>
              </div>
            </div>

            <div className="col-span-12 grid grid-cols-3 gap-6 h-[200px]">
              <button onClick={() => router.push("/planning")} className="btn-kiosk-primary h-full flex-col gap-4">
                <CalendarDays className="w-12 h-12" />
                <span className="text-2xl tracking-wider text-center">MAINTENANCE<br/>& WBS PLANNING</span>
              </button>
              <button onClick={() => router.push("/return")} className="btn-kiosk-secondary h-full flex-col gap-4">
                <ShieldAlert className="w-12 h-12" />
                <span className="text-2xl tracking-wider text-center">AI INSPECTION<br/>OVERRIDE</span>
              </button>
              <button onClick={() => router.push("/admin")} className="btn-kiosk-secondary h-full flex-col gap-4">
                <Settings className="w-12 h-12" />
                <span className="text-2xl tracking-wider text-center">SYSTEM ADMIN<br/>& AUDIT LOGS</span>
              </button>
            </div>
          </div>
        )}

        {/* FINANCE VIEW */}
        {currentUser.role === "FINANCE" && (
          <FinanceModule />
        )}

      </div>
    </div>
  );
}
