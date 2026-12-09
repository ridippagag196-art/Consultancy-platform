"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { checkPin, endSession, recordFailure, requireCrew, startSession, tooManyFailures } from "@/lib/auth";
import { crewById, logActivity } from "@/lib/jobs";

export type CrewLoginState = { error: string; crew: string } | null;

export async function crewLogin(_prev: CrewLoginState, form: FormData): Promise<CrewLoginState> {
  const id = String(form.get("crew") ?? "").slice(0, 40);
  const pin = String(form.get("pin") ?? "");
  if (await tooManyFailures("field")) return { error: "Too many attempts. Try again in 15 minutes.", crew: id };
  const crew = await crewById(id);
  if (!crew || !checkPin(pin, crew.pin_hash)) {
    await recordFailure("field");
    return { error: crew && !crew.pin_hash ? "This crew has no PIN yet. Ask the office to set one." : "Wrong crew or PIN.", crew: id };
  }
  await startSession({ role: "field", crewId: crew.id });
  redirect("/field");
}

export async function crewLogout() {
  await endSession();
  redirect("/field");
}

/** Crew marks its field work done: the job moves to Processing. */
export async function completeFieldWork(form: FormData) {
  const crewId = await requireCrew();
  const jobId = Number(form.get("jobId"));
  const rows = await sql(
    "update jobs set stage = 'Processing', updated_at = now() where id = $1 and crew_id = $2 and stage = 'Field survey' returning id",
    [jobId, crewId],
  );
  if (rows.length) await logActivity(jobId, "field", "Field work complete; data is being processed (CAD & GIS).");
  refresh();
}
