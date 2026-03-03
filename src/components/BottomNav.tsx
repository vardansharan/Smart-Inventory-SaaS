"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BottomNav() {
    const pathname = usePathname();

    const navItems = [
        {
            name: "POS",
            href: "/",
            // Calculator Icon
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="16" height="20" x="4" y="2" rx="2" />
                    <line x1="8" x2="16" y1="6" y2="6" />
                    <line x1="16" x2="16.01" y1="14" y2="14" />
                    <line x1="8" x2="8.01" y1="10" y2="10" />
                    <line x1="12" x2="12.01" y1="10" y2="10" />
                    <line x1="16" x2="16.01" y1="10" y2="10" />
                    <line x1="8" x2="8.01" y1="14" y2="14" />
                    <line x1="12" x2="12.01" y1="14" y2="14" />
                    <line x1="8" x2="8.01" y1="18" y2="18" />
                    <line x1="12" x2="12.01" y1="18" y2="18" />
                    <line x1="16" x2="16.01" y1="18" y2="18" />
                </svg>
            ),
        },
        {
            name: "Inventory",
            href: "/inventory",
            // Package/Box Icon
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                    <path d="m3.3 7 8.7 5 8.7-5" />
                    <path d="M12 22V12" />
                </svg>
            ),
        },
        {
            name: "Khata",
            href: "/khata",
            // Book/Ledger Icon
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                </svg>
            ),
        }
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-[#09090b]/90 backdrop-blur-md border-t border-white/10 pb-safe pt-2 px-6 pb-4 z-50">
            <ul className="flex items-center justify-between max-w-md mx-auto relative">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;

                    return (
                        <li key={item.name} className="flex-1">
                            <Link
                                href={item.href}
                                className={`flex flex-col items-center justify-center gap-1 w-full py-2 transition-all duration-200 ${isActive ? "text-pos-primary" : "text-white/40 hover:text-white/70"
                                    }`}
                            >
                                <div className={`relative p-1.5 rounded-xl transition-all duration-300 ${isActive ? "bg-pos-primary/10 scale-110" : "scale-100"
                                    }`}>
                                    {item.icon}
                                </div>
                                <span className={`text-[10px] font-medium tracking-wide transition-all ${isActive ? "font-bold" : ""
                                    }`}>
                                    {item.name}
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
