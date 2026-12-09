"use client";

import { useActionState } from "react";
import { findProject } from "./actions";

const field = "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-ink focus:border-teal focus:outline-none";

export function FindForm() {
  const [state, action, pending] = useActionState(findProject, null);
  return (
    <form action={action} key={JSON.stringify(state)} className="mt-6 flex flex-col gap-4 rounded-xl border border-line bg-white p-6">
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Reference
        <input name="ref" required defaultValue={state?.ref} placeholder="RAI-0001" autoCapitalize="characters" className={`${field} font-mono`} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Phone number
        <input name="phone" type="tel" required defaultValue={state?.phone} autoComplete="tel" className={field} />
      </label>
      {state?.error && (
        <p role="alert" className="text-sm font-medium text-[#B91C1C]">
          {state.error}
        </p>
      )}
      <button disabled={pending} className="min-h-12 rounded-lg bg-teal font-semibold text-white hover:bg-teal-700 disabled:opacity-60">
        {pending ? "Looking…" : "Find my project"}
      </button>
    </form>
  );
}
