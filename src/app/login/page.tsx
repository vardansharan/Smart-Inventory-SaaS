"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function LoginScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    const handleAuth = async (isSignUp: boolean) => {
        try {
            setIsLoading(true);
            setError(null);
            const supabase = createClient();

            // We are waiting for the real Project URL from the user. 
            // If the URL is missing, Supabase client will throw an error.
            if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL === "YOUR_SUPABASE_URL_HERE") {
                throw new Error("Missing Supabase Project URL. Please configure .env.local");
            }

            if (isSignUp) {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                });
                if (error) throw error;
                alert("Check your email for the confirmation link!");
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                router.push("/");
            }
        } catch (err: any) {
            setError(err.message || "An error occurred during authentication.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="flex flex-col min-h-screen bg-background text-foreground relative justify-center p-6">
            {/* Background glow */}
            <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-64 h-64 bg-pos-primary/20 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12 w-64 h-64 bg-pos-accent/20 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative z-10 w-full max-w-sm mx-auto flex flex-col gap-8">

                {/* Header */}
                <div className="flex flex-col items-center text-center gap-4">
                    <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-pos-primary to-pos-accent flex items-center justify-center font-bold text-white shadow-xl shadow-pos-primary/30 text-2xl">
                        S
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Smart POS</h1>
                        <p className="text-sm text-white/50 mt-1">Zero-effort management for your store</p>
                    </div>
                </div>

                {/* Auth Form */}
                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col gap-4 backdrop-blur-xl shadow-2xl">
                    {error && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs text-center font-medium">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-col gap-3">
                        <div>
                            <label className="text-xs font-semibold text-white/60 ml-1 uppercase tracking-wider">Email or Phone</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="store@example.com"
                                className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-sm text-foreground placeholder:text-white/20 focus:outline-none focus:border-pos-primary/50 transition-colors"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-white/60 ml-1 uppercase tracking-wider">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-sm text-foreground placeholder:text-white/20 focus:outline-none focus:border-pos-primary/50 transition-colors"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 mt-4">
                        <button
                            onClick={() => handleAuth(false)}
                            disabled={isLoading}
                            className="w-full bg-pos-primary hover:bg-pos-primary/90 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-pos-primary/30 active:scale-[0.98] transition-all flex items-center justify-center disabled:opacity-50"
                        >
                            {isLoading ? "Please wait..." : "Secure Login"}
                        </button>
                        <button
                            onClick={() => handleAuth(true)}
                            disabled={isLoading}
                            className="w-full bg-white/5 hover:bg-white/10 text-white font-semibold py-3.5 rounded-xl active:scale-[0.98] transition-all flex items-center justify-center disabled:opacity-50"
                        >
                            Register New Store
                        </button>
                    </div>
                </div>

                <p className="text-center text-xs text-white/40">
                    Secure, encrypted access entirely offline-capable down the road.
                </p>

            </div>
        </main>
    );
}
