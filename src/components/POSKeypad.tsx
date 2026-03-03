"use client";

import { useEffect } from "react";

export default function POSKeypad({ onKeyPress }: { onKeyPress: (key: string) => void }) {
    const keys = [
        "1", "2", "3",
        "4", "5", "6",
        "7", "8", "9",
        "CLEAR", "0", "BACKSPACE"
    ];

    // Add physical keyboard support for fast entry
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Prevent default behavior for backspace to avoid going back in history
            if (e.key === "Backspace") {
                e.preventDefault();
            }
            if (e.key >= "0" && e.key <= "9") {
                onKeyPress(e.key);
            } else if (e.key === "Backspace") {
                onKeyPress("BACKSPACE");
            } else if (e.key === "Escape" || e.key === "c" || e.key === "C" || e.key === "Delete") {
                onKeyPress("CLEAR");
            } else if (e.key === "Enter") {
                // We could trigger charge here, but we pass it as a prop so maybe not needed here
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onKeyPress]);

    return (
        <div className="grid grid-cols-3 gap-3 md:gap-4">
            {keys.map((key) => {
                const isAction = key === "CLEAR" || key === "BACKSPACE";

                return (
                    <button
                        key={key}
                        onClick={() => onKeyPress(key)}
                        className={`
              h-[4.5rem] md:h-20 rounded-2xl text-3xl font-semibold transition-all active:scale-95
              flex items-center justify-center touch-manipulation select-none
              ${isAction
                                ? "bg-white/5 text-rose-400 hover:bg-white/10 shadow-inner"
                                : "bg-white/10 text-white hover:bg-white/20 shadow-sm shadow-black/20"
                            }
            `}
                    >
                        {key === "BACKSPACE" ? (
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" /><line x1="18" y1="9" x2="12" y2="15" /><line x1="12" y1="9" x2="18" y2="15" /></svg>
                        ) : key === "CLEAR" ? (
                            <span className="text-xl font-bold tracking-widest text-[#f87171]">C</span>
                        ) : (
                            key
                        )}
                    </button>
                );
            })}
        </div>
    );
}
