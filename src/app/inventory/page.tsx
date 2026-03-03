"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";

export default function InventoryScreen() {
    const [searchQuery, setSearchQuery] = useState("");
    const [items, setItems] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState<User | null>(null);

    // Add Item Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newItemName, setNewItemName] = useState("");
    const [newItemCategory, setNewItemCategory] = useState("");
    const [newItemPrice, setNewItemPrice] = useState("");
    const [newItemStock, setNewItemStock] = useState("");
    const [isAdding, setIsAdding] = useState(false);

    const supabase = createClient();

    useEffect(() => {
        const fetchUserAndData = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
            if (user) {
                fetchInventory();
            }
        };
        fetchUserAndData();
    }, []);

    const fetchInventory = async () => {
        setIsLoading(true);
        const { data, error } = await supabase
            .from('inventory_items')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Error fetching inventory:", error);
        } else {
            setItems(data || []);
        }
        setIsLoading(false);
    };

    const handleAddItem = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return alert("Must be logged in to add items.");
        if (!newItemName || !newItemPrice) return alert("Please fill required fields.");

        setIsAdding(true);
        const { error } = await supabase.from('inventory_items').insert([
            {
                user_id: user.id,
                name: newItemName,
                category: newItemCategory || "Uncategorized",
                price: parseFloat(newItemPrice),
                stock: parseInt(newItemStock || "0"),
            }
        ]);

        setIsAdding(false);

        if (error) {
            console.error(error);
            alert("Error adding item: " + error.message);
        } else {
            // Complete reset and refresh
            setIsModalOpen(false);
            setNewItemName("");
            setNewItemCategory("");
            setNewItemPrice("");
            setNewItemStock("");
            fetchInventory(); // Refresh the list
        }
    };

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const criticallyLowCount = items.filter(item => item.stock < 10).length;

    return (
        <main className="flex flex-col min-h-screen bg-background text-foreground relative pb-24">
            {/* Header */}
            <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-white/5 pt-6 pb-4 px-6 flex flex-col gap-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold tracking-tight">Inventory</h1>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 bg-pos-primary hover:bg-pos-primary/80 transition-colors text-white text-sm font-semibold px-4 py-2 rounded-full shadow-lg shadow-pos-primary/20"
                    >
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
                {isLoading ? (
                    <div className="text-center py-10 text-white/40 text-sm animate-pulse">
                        Loading inventory from secure database...
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="text-center py-10 text-white/40 text-sm flex flex-col items-center gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-20"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" /></svg>
                        <p>{searchQuery ? "No items match your search." : "Your inventory is empty. Add your first item!"}</p>
                    </div>
                ) : (
                    filteredItems.map(item => (
                        <div key={item.id} className="bg-white/5 border border-white/5 rounded-2xl p-4 flex items-center justify-between group hover:bg-white/10 transition-colors">
                            <div className="flex flex-col gap-1 flex-1 pr-4">
                                <h3 className="font-medium text-white/90 truncate">{item.name}</h3>
                                <p className="text-xs text-white/40 flex items-center gap-2">
                                    <span className="bg-white/5 px-2 py-0.5 rounded-full">{item.category || "General"}</span>
                                    <span>₹{item.price.toFixed(2)}</span>
                                </p>
                            </div>

                            <div className={`flex flex-col items-end gap-1 min-w-[4rem] ${item.stock < 10 ? 'text-red-400' : 'text-pos-accent'}`}>
                                <span className="text-xl font-bold tabular-nums leading-none">{item.stock}</span>
                                <span className="text-[10px] uppercase font-bold tracking-wider opacity-80 mt-1">
                                    {item.stock < 10 ? 'Low' : 'Stock'}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </section>

            {/* Floating Auto-Refill Suggestion CTA */}
            {criticallyLowCount > 0 && !isLoading && (
                <div className="fixed bottom-24 left-4 right-4 max-w-md mx-auto bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/20 backdrop-blur-md p-4 rounded-2xl flex items-center justify-between shadow-xl z-20">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 shrink-0 rounded-full bg-red-500/20 flex items-center justify-center text-red-400">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>
                        </div>
                        <div className="truncate pr-2">
                            <p className="text-sm font-semibold text-white/90 truncate">{criticallyLowCount} item{criticallyLowCount > 1 ? 's' : ''} critically low</p>
                            <p className="text-xs text-red-400 font-medium truncate">Auto-order from Dealer?</p>
                        </div>
                    </div>
                    <button className="shrink-0 bg-white/10 hover:bg-white/20 text-red-400 text-sm font-bold px-4 py-2 rounded-xl transition-colors">
                        Review
                    </button>
                </div>
            )}

            {/* ADD ITEM MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center bg-black/60 backdrop-blur-sm px-4 pb-4 sm:p-4">
                    <div className="bg-[#121215] w-full max-w-md rounded-3xl p-6 shadow-[0_0_40px_rgba(0,0,0,0.5)] border border-white/10 animate-in slide-in-from-bottom-10 sm:zoom-in-95 fade-in duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-pos-primary"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" /></svg>
                                Add New Item
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="bg-white/5 p-2 rounded-full text-white/50 hover:bg-white/10 hover:text-white transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        <form onSubmit={handleAddItem} className="flex flex-col gap-5">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-white/60 ml-1 uppercase tracking-wider">Item Name *</label>
                                <input required type="text" value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="e.g. Aashirvaad Atta 5kg" className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 px-4 text-sm focus:outline-none focus:ring-1 focus:ring-pos-primary/50 focus:border-pos-primary/50 transition-all font-medium" />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-white/60 ml-1 uppercase tracking-wider">Category</label>
                                <input type="text" value={newItemCategory} onChange={e => setNewItemCategory(e.target.value)} placeholder="e.g. Grocery" className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 px-4 text-sm focus:outline-none focus:ring-1 focus:ring-pos-primary/50 focus:border-pos-primary/50 transition-all font-medium" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-white/60 ml-1 uppercase tracking-wider">Price (₹) *</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 font-medium">₹</span>
                                        <input required type="number" step="0.01" value={newItemPrice} onChange={e => setNewItemPrice(e.target.value)} placeholder="0.00" className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 pl-8 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-pos-primary/50 focus:border-pos-primary/50 transition-all font-medium tabular-nums" />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-white/60 ml-1 uppercase tracking-wider">Initial Stock</label>
                                    <input type="number" min="0" value={newItemStock} onChange={e => setNewItemStock(e.target.value)} placeholder="0" className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 px-4 text-sm focus:outline-none focus:ring-1 focus:ring-pos-primary/50 focus:border-pos-primary/50 transition-all font-medium tabular-nums" />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-4 pt-2 border-t border-white/5">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm py-3.5 rounded-xl transition-all active:scale-[0.98]">
                                    Cancel
                                </button>
                                <button disabled={isAdding} type="submit" className="flex-[2] bg-pos-primary hover:bg-pos-primary/90 text-white font-bold text-sm py-3.5 rounded-xl shadow-[0_4px_20px_rgba(59,130,246,0.3)] transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center">
                                    {isAdding ? (
                                        <span className="flex items-center gap-2">
                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                            Saving...
                                        </span>
                                    ) : "Save to Inventory"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}
