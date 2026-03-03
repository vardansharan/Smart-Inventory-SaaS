"use client";

import { useState } from "react";

const DUMMY_INVENTORY = [
    { id: 1, name: "Parle-G 50g", category: "Biscuits", stock: 145, price: 5 },
    { id: 2, name: "Lays Classic Salted", category: "Snacks", stock: 8, price: 20 }, // Low stock
    { id: 3, name: "Coca Cola 750ml", category: "Beverages", stock: 42, price: 40 },
    { id: 4, name: "India Gate Basmati 1kg", category: "Grains", stock: 12, price: 150 },
    { id: 5, name: "Amul Butter 100g", category: "Dairy", stock: 5, price: 58 }, // Low stock
    { id: 6, name: "Maggi 2-Min Noodles", category: "Snacks", stock: 210, price: 14 },
    { id: 7, name: "Tata Salt 1kg", category: "Groceries", stock: 88, price: 28 },
    { id: 8, name: "Surf Excel Easy Wash 1kg", category: "Cleaning", stock: 2, price: 130 }, // Very low
];

export default function InventoryScreen() {
    const [searchQuery, setSearchQuery] = useState("");

    const filteredItems = DUMMY_INVENTORY.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <main className="flex flex-col min-h-screen bg-background text-foreground relative pb-24">
            {/* Header */}
            <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-white/5 pt-6 pb-4 px-6 flex flex-col gap-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold tracking-tight">Inventory</h1>
                    <button className="flex items-center gap-2 bg-pos-primary hover:bg-pos-primary/80 transition-colors text-white text-sm font-semibold px-4 py-2 rounded-full shadow-lg shadow-pos-primary/20">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                        Add Stock
                    </button>
                </div>

                {/* Search */}
                <div className="relative">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                    <input
                        type="text"
                        placeholder="Search items..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-white/30 focus:outline-none focus:border-pos-primary/50 transition-colors"
                    />
                </div>
            </header>

            {/* List */}
            <section className="p-4 flex flex-col gap-3">
                {filteredItems.map(item => (
                    <div key={item.id} className="bg-white/5 border border-white/5 rounded-2xl p-4 flex items-center justify-between">
                        <div className="flex flex-col gap-1">
                            <h3 className="font-medium text-white/90">{item.name}</h3>
                            <p className="text-xs text-white/40">{item.category} • ₹{item.price}</p>
                        </div>

                        <div className={`flex flex-col items-end gap-1 ${item.stock < 10 ? 'text-red-400' : 'text-pos-accent'}`}>
                            <span className="text-xl font-bold tabular-nums">{item.stock}</span>
                            <span className="text-[10px] uppercase font-bold tracking-wider opacity-80">
                                {item.stock < 10 ? 'Low Stock' : 'In Stock'}
                            </span>
                        </div>
                    </div>
                ))}
                {filteredItems.length === 0 && (
                    <div className="text-center py-10 text-white/40 text-sm">
                        No items found.
                    </div>
                )}
            </section>

            {/* Floating Auto-Refill Suggestion CTA (Simulating AI Action) */}
            <div className="fixed bottom-24 left-4 right-4 bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/20 backdrop-blur-md p-4 rounded-2xl flex items-center justify-between shadow-xl">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-white/90">3 items critically low</p>
                        <p className="text-xs text-red-400 font-medium">Auto-order from Dealer?</p>
                    </div>
                </div>
                <button className="bg-white/10 hover:bg-white/20 text-red-400 text-sm font-bold px-4 py-2 rounded-xl transition-colors">
                    Review
                </button>
            </div>

        </main>
    );
}
