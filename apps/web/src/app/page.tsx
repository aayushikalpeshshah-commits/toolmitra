"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, Radio, ShieldCheck, Wifi } from "lucide-react";

export default function WelcomePage() {
  const router = useRouter();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div 
      className="flex flex-col items-center justify-between h-full min-h-[80vh] cursor-pointer"
      onClick={() => router.push("/auth")}
    >
      <div className="flex w-full justify-between items-start pt-4">
        <div className="flex flex-col">
          <h1 className="text-4xl font-black text-primary tracking-tighter">TOOL<span className="text-foreground">MITRA</span></h1>
          <p className="text-muted-foreground text-sm font-semibold tracking-widest uppercase mt-1">Industrial Tool Management</p>
        </div>
        
        <div className="flex gap-4">
          <div className="flex items-center gap-2 bg-card px-3 py-1.5 rounded-full border shadow-sm">
            <Wifi className="w-4 h-4 text-green-500" />
            <span className="text-xs font-bold text-green-500">ONLINE</span>
          </div>
          <div className="flex items-center gap-2 bg-card px-3 py-1.5 rounded-full border shadow-sm">
            <Activity className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold">DISPENSER OK</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center space-y-12">
        <div className="text-9xl font-black tracking-tighter shadow-sm">
          {time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })}
        </div>
        <div className="text-3xl text-muted-foreground font-medium uppercase tracking-widest">
          {time.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
        
        <div className="mt-16 animate-pulse">
          <div className="bg-primary/20 p-8 rounded-full">
            <div className="bg-primary text-primary-foreground p-10 rounded-full shadow-[0_0_40px_rgba(59,130,246,0.5)]">
              <ShieldCheck className="w-20 h-20" />
            </div>
          </div>
        </div>
        
        <h2 className="text-4xl font-bold uppercase tracking-widest mt-8 animate-bounce">
          Tap anywhere to begin
        </h2>
      </div>

      <div className="w-full text-center pb-8">
        <p className="text-muted-foreground font-mono text-xs opacity-50 uppercase tracking-widest">
          System ID: #TM-V2-BLR-01 &nbsp;|&nbsp; Version: 2.1.0-industrial
        </p>
      </div>
    </div>
  );
}
