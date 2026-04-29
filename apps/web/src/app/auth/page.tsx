"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "../../lib/store";
import { ArrowLeft, ChevronLeft, CreditCard, Delete} from "lucide-react";

export default function AuthPage() {
  const router = useRouter();
  const { login } = useSession();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const handleKeypad = (num: string) => {
    setError(false);
    if (pin.length < 4) {
      setPin(prev => prev + num);
      if (pin.length === 3) {
        // Auto submit on 4th digit
        submitPin(pin + num);
      }
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
    setError(false);
  };

  const submitPin = (finalPin: string) => {
    const success = login(finalPin);
    if (success) {
      router.push("/dashboard");
    } else {
      setError(true);
      setPin("");
    }
  };

  return (
    <div className="flex flex-col h-full min-h-[80vh]">
      <div className="flex items-center gap-4 mb-12 cursor-pointer" onClick={() => router.push("/")}>
        <ChevronLeft className="w-10 h-10 text-muted-foreground" />
        <span className="text-xl font-semibold text-muted-foreground uppercase tracking-widest">Cancel Login</span>
      </div>

      <div className="flex flex-1 items-center justify-center gap-24">
        
        {/* RFID Scan Simulation Side */}
        <div className="flex flex-col items-center justify-center space-y-8 p-12 kiosk-card bg-card/40 border-dashed border-2 flex-1 max-w-md h-full min-h-[400px]">
          <div className="p-8 bg-muted rounded-full animate-pulse opacity-80">
            <CreditCard className="w-24 h-24 text-muted-foreground" />
          </div>
          <div className="text-center">
            <h2 className="text-3xl font-black uppercase tracking-wider mb-2">Scan ID Card</h2>
            <p className="text-muted-foreground text-lg">Place your RFID badge on the scanner below the screen.</p>
          </div>
          {/* [HARDWARE] RFID Reader polling would trigger login here */}
        </div>

        <div className="w-px h-80 bg-border"></div>

        {/* PIN Entry Side */}
        <div className="flex flex-col items-center justify-center flex-1 max-w-sm">
          <h2 className="text-2xl font-bold uppercase tracking-wider mb-8 text-center w-full">Or Enter Access PIN</h2>
          
          <div className="flex gap-4 mb-8">
            {[0, 1, 2, 3].map((i) => (
              <div 
                key={i} 
                className={`w-16 h-16 rounded-xl border-2 flex items-center justify-center text-3xl font-black transition-colors ${
                  pin.length > i 
                    ? "bg-foreground text-background border-foreground shadow-[0_0_15px_rgba(255,255,255,0.3)]" 
                    : error ? "border-destructive/50 bg-destructive/10" : "bg-card border-border"
                }`}
              >
                {pin.length > i ? "•" : ""}
              </div>
            ))}
          </div>

          {error && <p className="text-destructive font-bold mb-4 uppercase tracking-wider animate-pulse">Invalid Access PIN</p>}

          <div className="grid grid-cols-3 gap-4 w-full">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map(num => (
              <button 
                key={num}
                onClick={() => handleKeypad(num)}
                className="h-20 text-3xl kiosk-card font-bold hover:bg-muted active:bg-secondary active:scale-95 transition-all"
              >
                {num}
              </button>
            ))}
            <button className="h-20 text-xl font-bold bg-transparent"></button>
            <button 
              onClick={() => handleKeypad("0")}
              className="h-20 text-3xl kiosk-card font-bold hover:bg-muted active:bg-secondary active:scale-95 transition-all"
            >
              0
            </button>
            <button 
              onClick={handleDelete}
              className="h-20 flex items-center justify-center kiosk-card text-destructive hover:bg-destructive/10 active:bg-destructive/20 active:scale-95 transition-all"
            >
              <Delete className="w-8 h-8" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
