"use client";
import { useState, type FormEvent } from "react";
import { Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (pending) return;
    setPending(true); setError("");
    try {
      const response = await fetch("/api/auth/login", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({email,password}) });
      const body = await response.json();
      if (!response.ok || !body.success) throw new Error(body.error || "Unable to sign in.");
      // A fresh document also clears React Query/cart state from any prior account.
      window.location.replace("/dashboard");
    } catch (e) { setError(e instanceof Error ? e.message : "Connection failed. Try again."); setPending(false); }
  }
  return <main className="min-h-screen grid bg-background lg:grid-cols-[1fr_1fr]">
    <section className="hidden lg:flex flex-col justify-between bg-[#193d33] text-white p-14 xl:p-20">
      <div className="text-lg font-semibold tracking-tight">Kitchen Diaries <span className="text-emerald-200 text-xs ml-2">POS</span></div>
      <div><p className="text-xs uppercase tracking-[.14em] text-emerald-200 mb-6">Restaurant operations</p><h1 className="text-4xl xl:text-5xl font-semibold leading-tight tracking-tight max-w-lg">Your entire restaurant, in one workspace.</h1><p className="mt-6 max-w-md text-emerald-100/80 leading-relaxed">Manage orders, kitchen workflow, billing and inventory with a single, connected platform.</p></div>
      <p className="text-sm text-emerald-100/70">Kitchen Diaries · Restaurant management</p>
    </section>
    <section className="flex items-center justify-center p-6 sm:p-12"><div className="w-full max-w-sm">
      <Link href="/" prefetch={false} className="text-sm font-semibold text-primary">Kitchen Diaries</Link>
      <h2 className="text-3xl font-semibold tracking-tight mt-8">Welcome back</h2><p className="text-muted-foreground text-sm mt-2">Sign in to your restaurant workspace.</p>
      <form method="post" action="/api/auth/login" onSubmit={submit} className="space-y-5 mt-8">
        <label className="block text-sm font-medium">Email address<input name="email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 h-12 w-full rounded-lg border bg-card px-4 outline-none focus:ring-2 focus:ring-primary/30" placeholder="you@restaurant.com" /></label>
        <label className="block text-sm font-medium">Password<input name="password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 h-12 w-full rounded-lg border bg-card px-4 outline-none focus:ring-2 focus:ring-primary/30" placeholder="Enter password" /></label>
        {error && <p role="alert" className="rounded-lg bg-red-50 text-red-800 p-3 text-sm">{error}</p>}
        <button disabled={pending} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-primary-foreground disabled:opacity-60">{pending ? <><Loader2 className="size-4 animate-spin"/> Signing in…</> : <>Sign in <ArrowRight className="size-4"/></>}</button>
      </form><p className="mt-6 text-xs text-muted-foreground">Secure sign-in to your restaurant workspace</p>
    </div></section>
  </main>;
}
