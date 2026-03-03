"use client";

import { useState } from "react";
import POSKeypad from "@/components/POSKeypad";

export default function POSScreen() {
  const [amount, setAmount] = useState("0");

  const handleKeyPress = (key: string) => {
    if (key === "BACKSPACE") {
      setAmount((prev) => (prev.length > 1 ? prev.slice(0, -1) : "0"));
    } else if (key === "CLEAR") {
      setAmount("0");
    } else {
      if (amount === "0") {
        setAmount(key);
      } else {
        // Prevent amount from getting insanely huge
        if (amount.length < 7) {
          setAmount((prev) => prev + key);
        }
      }
    }
  };

  const handleCharge = () => {
    if (amount === "0") return;
    alert(`Charged ₹${amount}`);
    setAmount("0");
  };

  return (
    <main className="flex flex-col h-[100dvh] bg-pos-secondary text-foreground selection:bg-pos-primary/30">
      {/* Header */}
      <header className="flex justify-between items-center p-4 border-b border-white/5 bg-background shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pos-primary to-pos-accent flex items-center justify-center font-bold text-white shadow-lg shadow-pos-primary/20">
            S
          </div>
          <div>
            <h1 className="font-semibold tracking-tight text-lg leading-tight">Smart POS</h1>
            <p className="text-xs text-white/50 font-medium">Station 1</p>
          </div>
        </div>
        <div className="text-sm font-medium px-3 py-1.5 rounded-full bg-white/5 text-white/80 border border-white/10 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-pos-accent animate-pulse"></span>
          Online
        </div>
      </header>

      {/* Display Area */}
      <section className="flex-1 flex flex-col justify-end p-6 pb-8 bg-background relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-pos-primary/10 rounded-full blur-[80px] pointer-events-none" />

        <div className="w-full text-right flex flex-col items-end relative z-10 transition-all">
          <p className="text-white/40 text-sm font-semibold mb-2 tracking-widest uppercase">Current Sale</p>
          <div className="flex items-center gap-2 text-pos-primary font-bold overflow-hidden h-24">
            <span className="text-5xl opacity-80 pt-2">₹</span>
            <span className="text-8xl tracking-tighter tabular-nums drop-shadow-md">{amount}</span>
          </div>
        </div>
      </section>

      {/* Keypad & Actions Area */}
      <section className="bg-[#121215] p-5 pb-8 rounded-t-[2rem] shadow-[0_-10px_40px_rgba(0,0,0,0.6)] border-t border-white/5 flex flex-col gap-4 relative z-20">
        <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-2" />
        <POSKeypad onKeyPress={handleKeyPress} />

        <button
          onClick={handleCharge}
          className="w-full mt-2 bg-gradient-to-r from-pos-primary to-blue-600 hover:from-blue-500 hover:to-pos-primary active:scale-[0.98] transition-all text-white font-bold text-2xl py-5 rounded-2xl shadow-xl shadow-pos-primary/20 flex items-center justify-center gap-3"
        >
          <span>Charge</span>
          <div className="w-1.5 h-1.5 rounded-full bg-white/50" />
          <span className="opacity-90 font-medium">₹{amount}</span>
        </button>
      </section>
    </main>
  );
}
