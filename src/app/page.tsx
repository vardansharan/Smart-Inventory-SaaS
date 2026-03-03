"use client";

import { useState, useEffect } from "react";
import POSKeypad from "@/components/POSKeypad";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";

type InventoryItem = {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
};

type CartItem = InventoryItem & { cartQty: number };

export default function POSScreen() {
  const [amount, setAmount] = useState("0");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isCharging, setIsCharging] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    const fetchUserAndInventory = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) {
        fetchInventory();
      }
    };
    fetchUserAndInventory();
  }, []);

  const fetchInventory = async () => {
    const { data } = await supabase.from('inventory_items').select('*').order('name');
    setInventory(data || []);
  };

  const handleKeyPress = (key: string) => {
    if (cart.length > 0) return; // Disable keypad if using cart

    if (key === "BACKSPACE") {
      setAmount((prev) => (prev.length > 1 ? prev.slice(0, -1) : "0"));
    } else if (key === "CLEAR") {
      setAmount("0");
    } else {
      if (amount === "0") {
        setAmount(key);
      } else {
        if (amount.length < 7) {
          setAmount((prev) => prev + key);
        }
      }
    }
  };

  const activeTotal = cart.length > 0
    ? cart.reduce((sum, item) => sum + item.price * item.cartQty, 0)
    : parseFloat(amount);

  const addToCart = (item: InventoryItem) => {
    if (item.stock <= 0) return alert("Out of stock!");

    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        if (existing.cartQty >= item.stock) {
          alert("Cannot exceed available stock.");
          return prev;
        }
        return prev.map((i) => i.id === item.id ? { ...i, cartQty: i.cartQty + 1 } : i);
      }
      return [...prev, { ...item, cartQty: 1 }];
    });
    setIsSearchOpen(false);
    setSearchQuery("");
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const handleCharge = async () => {
    if (activeTotal <= 0) return;
    if (!user) return alert("You must be logged in.");

    setIsCharging(true);

    try {
      // 1. Insert into sales_history
      const { error: saleError } = await supabase.from("sales_history").insert([
        {
          user_id: user.id,
          total_amount: activeTotal,
          items_sold: cart.length > 0 ? cart : [{ name: "Custom Amount", price: activeTotal, cartQty: 1 }],
          payment_method: "cash"
        }
      ]);

      if (saleError) throw saleError;

      // 2. Decrement inventory exactly for the cart items
      if (cart.length > 0) {
        // Run updates in parallel
        await Promise.all(cart.map(async (item) => {
          const newStock = item.stock - item.cartQty;
          await supabase
            .from('inventory_items')
            .update({ stock: newStock })
            .eq('id', item.id);
        }));
      }

      // Success
      setShowSuccessMessage(true);
      setCart([]);
      setAmount("0");
      fetchInventory(); // silently refresh inventory to get new stock numbers

      setTimeout(() => setShowSuccessMessage(false), 3000);

    } catch (err: any) {
      console.error(err);
      alert("Checkout failed: " + err.message);
    } finally {
      setIsCharging(false);
    }
  };

  const filteredInventory = inventory.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="flex flex-col h-[100dvh] bg-pos-secondary text-foreground selection:bg-pos-primary/30 relative overflow-hidden">

      {/* Header */}
      <header className="flex justify-between items-center p-4 pt-6 border-b border-white/5 bg-background shadow-sm flex-shrink-0 relative z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pos-primary to-pos-accent flex items-center justify-center font-bold text-white shadow-lg shadow-pos-primary/20">
            S
          </div>
          <div>
            <h1 className="font-semibold tracking-tight text-lg leading-tight">Smart POS</h1>
            <p className="text-xs text-white/50 font-medium">Station 1</p>
          </div>
        </div>

        <button
          onClick={() => setIsSearchOpen(true)}
          className="bg-white/5 border border-white/10 hover:bg-white/10 text-white text-sm px-4 py-2 rounded-xl flex items-center gap-2 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-70"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
          Search Items
        </button>
      </header>

      {/* Display Area (Cart or Number Pad Amount) */}
      <section className="flex-1 overflow-y-auto flex flex-col p-6 bg-background relative z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-pos-primary/10 rounded-full blur-[80px] pointer-events-none" />

        {cart.length > 0 ? (
          <div className="flex-1 w-full flex flex-col gap-3 relative z-10">
            <div className="flex justify-between items-end mb-2">
              <p className="text-white/40 text-sm font-semibold tracking-widest uppercase">Current Cart</p>
              <button onClick={() => setCart([])} className="text-red-400 text-xs font-semibold uppercase tracking-wider bg-red-400/10 px-2 py-1 rounded-md">Clear All</button>
            </div>

            {cart.map((item) => (
              <div key={item.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex justify-between items-center animate-in slide-in-from-right-4 fade-in duration-200">
                <div className="flex flex-col">
                  <span className="font-semibold text-white/90 truncate max-w-[150px]">{item.name}</span>
                  <span className="text-xs text-white/50">₹{item.price.toFixed(2)} x {item.cartQty}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold text-lg tabular-nums">₹{(item.price * item.cartQty).toFixed(2)}</span>
                  <button onClick={() => removeFromCart(item.id)} className="w-8 h-8 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center hover:bg-red-500/20 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-end items-end relative z-10 transition-all pb-6">
            <p className="text-white/40 text-sm font-semibold mb-2 tracking-widest uppercase">Calculator Mode</p>
            <div className="flex items-center gap-2 text-pos-primary font-bold overflow-hidden h-24">
              <span className="text-5xl opacity-80 pt-2">₹</span>
              <span className="text-8xl tracking-tighter tabular-nums drop-shadow-md">{amount}</span>
            </div>
          </div>
        )}
      </section>

      {/* Keypad & Actions Area */}
      <section className="bg-[#121215] p-5 pb-8 rounded-t-[2rem] shadow-[0_-20px_40px_rgba(0,0,0,0.6)] border-t border-white/5 flex flex-col gap-4 relative z-20 shrink-0">
        <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto" />

        {/* Only show keypad if the cart is empty */}
        {cart.length === 0 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <POSKeypad onKeyPress={handleKeyPress} />
          </div>
        )}

        <button
          onClick={handleCharge}
          disabled={isCharging || activeTotal === 0}
          className="w-full mt-2 bg-gradient-to-r from-pos-primary to-blue-600 hover:from-blue-500 hover:to-pos-primary active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 transition-all text-white font-bold text-2xl py-5 rounded-2xl shadow-xl shadow-pos-primary/20 flex items-center justify-center gap-3"
        >
          {isCharging ? (
            <span className="text-xl flex items-center gap-2">
              <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Processing...
            </span>
          ) : (
            <>
              <span>Charge</span>
              <div className="w-1.5 h-1.5 rounded-full bg-white/50" />
              <span className="opacity-90 font-medium tabular-nums">₹{activeTotal.toFixed(2)}</span>
            </>
          )}
        </button>
      </section>

      {/* Item Search Overlay */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-[#121215]/95 backdrop-blur-xl flex flex-col animate-in fade-in slide-in-from-bottom-10 duration-200">
          <div className="p-4 pt-6 border-b border-white/10 flex gap-3 items-center">
            <div className="relative flex-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
              <input
                autoFocus
                type="text"
                placeholder="Search inventory items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-4 pl-10 pr-4 text-base focus:outline-none focus:ring-1 focus:ring-pos-primary/50"
              />
            </div>
            <button onClick={() => setIsSearchOpen(false)} className="px-4 py-4 text-sm font-semibold text-white/60 hover:text-white bg-white/5 rounded-xl">Cancel</button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
            {filteredInventory.length === 0 ? (
              <div className="text-center py-10 text-white/40">No items found.</div>
            ) : (
              filteredInventory.map(item => (
                <button
                  key={item.id}
                  onClick={() => addToCart(item)}
                  disabled={item.stock <= 0}
                  className="bg-white/5 hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-white/5 p-4 rounded-2xl flex items-center justify-between text-left transition-colors active:scale-[0.98]"
                >
                  <div>
                    <h3 className="font-semibold text-white/90">{item.name}</h3>
                    <p className="text-xs text-white/50 mt-1">Stock: {item.stock} • {item.category || "General"}</p>
                  </div>
                  <div className="font-bold text-lg tabular-nums text-pos-accent">
                    ₹{item.price.toFixed(2)}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* Success Toast Overlay */}
      {showSuccessMessage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-none animate-in fade-in duration-300">
          <div className="bg-green-500/20 border border-green-500/50 backdrop-blur-lg px-8 py-6 rounded-3xl flex flex-col items-center gap-4 shadow-[0_0_100px_rgba(34,197,94,0.4)] animate-in zoom-in-50 duration-500">
            <div className="w-16 h-16 bg-gradient-to-tr from-green-400 to-green-600 rounded-full flex items-center justify-center text-white shadow-xl shadow-green-500/30">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Payment Successful</h2>
            <p className="text-green-200/80 font-medium">Inventory has been automatically updated.</p>
          </div>
        </div>
      )}

    </main>
  );
}
