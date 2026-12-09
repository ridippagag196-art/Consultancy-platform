"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { STAGES, type Stage } from "@/lib/data";
import { sql } from "@/lib/db";
import { endSession, hashPin, recordFailure, requireAdmin, sameSecret, startSession, tooManyFailures } from "@/lib/auth";
import { logActivity } from "@/lib/jobs";

const s = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);

/* ---------- sign in / out ---------- */

export async function adminLogin(_prev: string | null, form: FormData): Promise<string | null> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return "The office password isn't set up yet. Add ADMIN_PASSWORD in Vercel → Settings → Environment Variables, then redeploy.";
  if (await tooManyFailures("admin")) return "Too many attempts. Try again in 15 minutes.";
  if (!sameSecret(String(form.get("password") ?? ""), expected)) {
    await recordFailure("admin");
    return "Wrong password.";
  }
  await startSession({ role: "admin" });
  redirect("/admin");
}

export async function adminLogout() {
  await endSession();
  redirect("/admin");
}

/* ---------- jobs ---------- */

const STAGE_NOTE: Record<Stage, string> = {
  Enquiry: "Moved back to enquiry.",
  "Quote approved": "Quote approved.",
  "Field survey": "Field survey started.",
  Processing: "Field work complete; data is being processed (CAD & GIS).",
  "QC check": "Drawings and data are in senior QC review.",
  Delivered: "Deliverables issued. Thank you for choosing RAiOSH.",
};

export async function setStage(form: FormData) {
  await requireAdmin();
  const jobId = Number(form.get("jobId"));
  const stage = s(form, "stage") as Stage;
  if (!STAGES.includes(stage)) return;
  const rows = await sql("update jobs set stage = $1, updated_at = now() where id = $2 and stage <> $1 returning id", [stage, jobId]);
  if (rows.length) await logActivity(jobId, "office", STAGE_NOTE[stage]);
  refresh();
}

export async function assignCrew(form: FormData) {
  await requireAdmin();
  const jobId = Number(form.get("jobId"));
  const crew = s(form, "crew") || null;
  const rows = await sql<{ stage: Stage }>(
    "update jobs set crew_id = $1, updated_at = now() where id = $2 and crew_id is distinct from $1 returning stage",
    [crew, jobId],
  );
  if (rows.length) {
    await logActivity(jobId, "office", crew ? `${crew} assigned to the job.` : "Crew unassigned.");
    // Assigning a crew to a fresh enquiry implies the quote is approved and field work is next.
    if (crew && (rows[0].stage === "Enquiry" || rows[0].stage === "Quote approved")) {
      await sql("update jobs set stage = 'Field survey' where id = $1", [jobId]);
      await logActivity(jobId, "office", STAGE_NOTE["Field survey"]);
    }
  }
  refresh();
}

export async function addNote(form: FormData) {
  await requireAdmin();
  const jobId = Number(form.get("jobId"));
  const message = s(form, "message", 1000);
  if (!message) return;
  await logActivity(jobId, "office", message, form.get("public") === "on");
  refresh();
}

/* ---------- invoices ---------- */

const INVOICE_STATUS = ["Due", "Advance paid", "Paid"];

export async function createInvoice(form: FormData) {
  await requireAdmin();
  const jobId = Number(form.get("jobId"));
  const amount = Number(s(form, "amount").replace(/[,₹\s]/g, ""));
  const status = INVOICE_STATUS.includes(s(form, "status")) ? s(form, "status") : "Due";
  if (!(amount > 0)) return;
  await sql("insert into invoices (job_id, amount_inr, status) values ($1, $2, $3)", [jobId, amount, status]);
  await logActivity(jobId, "office", `Invoice raised (${status.toLowerCase()}).`);
  refresh();
}

export async function setInvoiceStatus(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("invoiceId"));
  const status = s(form, "status");
  if (!INVOICE_STATUS.includes(status)) return;
  await sql("update invoices set status = $1 where id = $2", [status, id]);
  refresh();
}

/* ---------- crews ---------- */

export async function saveCrew(_prev: string | null, form: FormData): Promise<string | null> {
  await requireAdmin();
  const id = s(form, "id", 40);
  if (!id) return "Crew name is required.";
  const pin = s(form, "pin", 12);
  if (pin && !/^\d{4,8}$/.test(pin)) return "PIN must be 4 to 8 digits.";
  await sql(
    `insert into crews (id, lead, phone, kit) values ($1, $2, $3, $4)
     on conflict (id) do update set lead = excluded.lead, phone = excluded.phone, kit = excluded.kit`,
    [id, s(form, "lead", 80), s(form, "phone", 30), s(form, "kit", 120)],
  );
  if (pin) {
    await sql("update crews set pin_hash = $1 where id = $2", [hashPin(pin), id]);
    // A new PIN signs out any phone still using the old one.
    await sql("delete from sessions where crew_id = $1", [id]);
  }
  refresh();
  return pin ? `Saved. New PIN is active for ${id}.` : "Saved.";
}
