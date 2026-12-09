"use client";

import { useActionState } from "react";
import { Badge, Wordmark } from "@/components/brand";
import { crewLogin } from "./actions";

export function CrewLogin({ crews }: { crews: string[] }) {
  const [state, action, pending] = useActionState(crewLogin, null);
  const field = "min-h-12 w-full rounded-lg border border-line bg-white px-3 text-base focus:border-teal focus:outline-none";
  return (
    <form action={action} className="m-5 flex w-full max-w-[380px] flex-col gap-4 self-start rounded-2xl bg-white p-6 shadow-xl">
      <span className="flex items-center gap-2">
        <Badge size={34} />
        <Wordmark className="text-xl" />
        <span className="font-semibold text-gold-ink">Field</span>
      </span>
      <h1 className="font-display text-2xl font-extrabold text-navy">Crew sign in</h1>
      {crews.length === 0 ? (
        <p className="rounded-lg bg-gold-50 p-3 text-sm text-gold-ink">
          No crew has a PIN yet. The office sets PINs in Admin → Field crews.
        </p>
      ) : (
        <>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Crew
            <select name="crew" required className={field} key={state?.crew} defaultValue={state?.crew}>
              {crews.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            PIN
            <input
              name="pin"
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              required
              className={`${field} font-mono tracking-widest`}
            />
          </label>
          {state?.error && (
            <p role="alert" className="text-sm font-medium text-[#B91C1C]">
              {state.error}
            </p>
          )}
          <button disabled={pending} className="min-h-12 rounded-lg bg-gold font-semibold text-navy disabled:opacity-60">
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </>
      )}
    </form>
  );
}
