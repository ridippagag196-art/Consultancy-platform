"use server";

import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { recordFailure, tooManyFailures } from "@/lib/auth";

const digits = (s: string) => s.replace(/\D/g, "").slice(-10);

export type FindState = { error: string; ref: string; phone: string } | null;

export async function findProject(_prev: FindState, form: FormData): Promise<FindState> {
  const rawRef = String(form.get("ref") ?? "").slice(0, 20);
  const rawPhone = String(form.get("phone") ?? "").slice(0, 30);
  const fail = (error: string) => ({ error, ref: rawRef, phone: rawPhone });
  const ref = rawRef.trim().toUpperCase();
  const phone = digits(rawPhone);
  if (!ref || phone.length < 10) return fail("Enter your reference (e.g. RAI-0001) and the phone number you used.");
  if (await tooManyFailures("track")) return fail("Too many attempts. Please wait 15 minutes or call the office.");

  const rows = await sql<{ track_token: string; phone: string }>("select track_token, phone from jobs where ref = $1", [ref]);
  const job = rows[0];
  if (!job || digits(job.phone) !== phone) {
    await recordFailure("track");
    return fail("We couldn't find a project with that reference and phone number.");
  }
  redirect(`/track/${job.track_token}`);
}
