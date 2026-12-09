"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Lockup } from "@/components/brand";
import { adminLogin } from "./actions";

export function AdminLogin() {
  const [error, action, pending] = useActionState(adminLogin, null);
  return (
    <div className="flex flex-1 items-center justify-center bg-navy p-5">
      <form action={action} className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        <Link href="/" aria-label="RAiOSH home">
          <Lockup sub="Office admin" />
        </Link>
        <h1 className="mt-6 font-display text-2xl font-extrabold text-navy">Office sign in</h1>
        <label className="mt-5 flex flex-col gap-1.5 text-sm font-medium">
          Password
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="rounded-lg border border-line px-3 py-2.5 focus:border-teal focus:outline-none"
          />
        </label>
        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-[#B91C1C]">
            {error}
          </p>
        )}
        <button disabled={pending} className="mt-5 min-h-12 w-full rounded-lg bg-gold font-semibold text-navy hover:bg-[#e6c36a] disabled:opacity-60">
          {pending ? "Signing in…" : "Sign in"}
        </button>
        <p className="mt-5 text-center text-sm text-muted">
          Field crew? <Link href="/field">Open the field app</Link>
        </p>
      </form>
    </div>
  );
}
