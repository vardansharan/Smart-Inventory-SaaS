"use client";

import { useState } from "react";

const DUMMY_KHATA = [
    { id: 1, name: "Ramesh Kirana", phone: "+91 98765 43210", balance: -4500, lastTxn: "2 days ago" }, // Owes money (Credit)
    { id: 2, name: "Suresh (Tea Stall)", phone: "+91 87654 32109", balance: -120, lastTxn: "Today" },
    { id: 3, name: "Amit Sharma", phone: "+91 76543 21098", balance: 500, lastTxn: "1 week ago" }, // Advanced money
    { id: 4, name: "Priya Enterprises", phone: "+91 65432 10987", balance: 0, lastTxn: "Yesterday" }, // Settled
    { id: 5, name: "Rahul Daily Needs", phone: "+91 54321 09876", balance: -12500, lastTxn: "1 month ago" }, // Defaulter risk
];

export default function KhataScreen() {
    const [activeTab, setActiveTab] = useState<"All" | "Receive" | "Pay">("All");

    const filteredCustomers = DUMMY_KHATA.filter(customer => {
        if (activeTab === "Receive") return customer.balance < 0;
        if (activeTab === "Pay") return customer.balance > 0;
        return true;
    });

    const totalToReceive = DUMMY_KHATA.reduce((acc, curr) => curr.balance < 0 ? acc + Math.abs(curr.balance) : acc, 0);
    const totalToPay = DUMMY_KHATA.reduce((acc, curr) => curr.balance > 0 ? acc + curr.balance : acc, 0);

    return (
        <main className="flex flex-col min-h-screen bg-background text-foreground pb-24">
            {/* Header & Metrics */}
            <header className="bg-pos-secondary border-b border-white/5 pt-6 pb-6 px-4 rounded-b-3xl shadow-lg relative z-10">
                <h1 className="text-2xl font-bold tracking-tight mb-6 flex items-center gap-2">
                    <span>Digital Khata</span>
                    <span className="bg-pos-accent/20 text-pos-accent text-[10px] uppercase font-bold px-2 py-0.5 rounded-full">Pro</span>
                </h1>

                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl">
                        <p className="text-xs text-red-500/70 font-semibold uppercase tracking-wider mb-1">You Will Get</p>
                        <p className="text-2xl font-bold text-red-400">₹{totalToReceive.toLocaleString()}</p>
                    </div>
                    <div className="bg-pos-accent/10 border border-pos-accent/20 p-4 rounded-2xl">
                        <p className="text-xs text-pos-accent/70 font-semibold uppercase tracking-wider mb-1">You Will Give</p>
                        <p className="text-2xl font-bold text-pos-accent">₹{totalToPay.toLocaleString()}</p>
                    </div>
                </div>
            </header>

            {/* Tabs */}
            <div className="flex px-4 pt-6 pb-4 overflow-x-auto hide-scrollbar gap-2">
                {["All", "Receive", "Pay"].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors shrink-0 ${activeTab === tab
                                ? "bg-white text-black"
                                : "bg-white/5 text-white/60 hover:bg-white/10"
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Customer List */}
            <section className="px-4 flex flex-col gap-3">
                {filteredCustomers.map(customer => {
                    const isSettled = customer.balance === 0;
                    const owesMe = customer.balance < 0;
                    const absBalance = Math.abs(customer.balance);

                    return (
                        <div key={customer.id} className="bg-white/5 border border-white/5 rounded-2xl p-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-500/20 to-purple-500/20 text-blue-400 flex items-center justify-center font-bold text-lg border border-white/5">
                                    {customer.name.charAt(0)}
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    <h3 className="font-semibold text-white/90 text-sm">{customer.name}</h3>
                                    <p className="text-xs text-white/40">{customer.lastTxn}</p>
                                </div>
                            </div>

                            <div className="flex flex-col items-end gap-1">
                                {isSettled ? (
                                    <span className="text-sm font-bold text-white/40">Settled</span>
                                ) : (
                                    <span className={`text-lg font-bold tabular-nums tracking-tight ${owesMe ? 'text-red-400' : 'text-pos-accent'}`}>
                                        ₹{absBalance.toLocaleString()}
                                    </span>
                                )}

                                {owesMe && (
                                    <button className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider text-[#25D366] bg-[#25D366]/10 px-2 py-1 rounded-md mt-1">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" /><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1Z" /><path d="M14 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1Z" /><path d="M9 15a.5.5 0 0 0 1 0v-1a.5.5 0 0 0-1 0v1Z" /><path d="M14 15a.5.5 0 0 0 1 0v-1a.5.5 0 0 0-1 0v1Z" /></svg>
                                        Remind
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </section>

            {/* Floating Add Customer Button */}
            <button className="fixed bottom-24 right-4 w-14 h-14 bg-pos-primary hover:bg-pos-primary/80 transition-colors rounded-full flex items-center justify-center shadow-lg shadow-pos-primary/40 text-white z-20">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" x2="19" y1="8" y2="14" /><line x1="22" x2="16" y1="11" y2="11" /></svg>
            </button>
        </main>
    );
}
