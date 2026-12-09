import "server-only";
import { sql } from "./db";
import type { Stage } from "./data";

export type JobRow = {
  id: number;
  ref: string;
  track_token: string;
  service_id: string;
  service_name: string;
  client_name: string;
  phone: string;
  email: string;
  client_type: string;
  village: string;
  mandal: string;
  survey_no: string;
  lat: number | null;
  lng: number | null;
  quantity: string;
  unit: string;
  formats: string[];
  needed_by: string | null;
  notes: string;
  estimate_inr: string;
  stage: Stage;
  crew_id: string | null;
  created_at: Date;
  updated_at: Date;
};

export type CrewRow = { id: string; lead: string; phone: string; kit: string; has_pin: boolean };
export type ActivityRow = { id: number; at: Date; actor: string; message: string; public: boolean };
export type InvoiceRow = { id: number; ref: string; job_id: number; job_ref: string; client_name: string; amount_inr: string; status: string; issued_at: string };
export type PointRow = { id: number; point_code: string; easting: string; northing: string; rl: string; remark: string; captured_at: Date; crew_id: string | null };

const INVOICE_COLS = `i.id, 'INV-' || lpad(i.id::text, 4, '0') as ref, i.job_id, j.ref as job_ref, j.client_name,
  i.amount_inr, i.status, to_char(i.issued_at, 'YYYY-MM-DD') as issued_at`;

export const listJobs = () => sql<JobRow>("select * from jobs order by created_at desc limit 500");

export const listCrews = () =>
  sql<CrewRow>("select id, lead, phone, kit, pin_hash is not null as has_pin from crews order by id");

export const listInvoices = () =>
  sql<InvoiceRow>(`select ${INVOICE_COLS} from invoices i join jobs j on j.id = i.job_id order by i.id desc`);

export async function jobByRef(ref: string) {
  return (await sql<JobRow>("select * from jobs where ref = $1", [ref]))[0] ?? null;
}

export async function jobByToken(token: string) {
  return (await sql<JobRow>("select * from jobs where track_token = $1", [token]))[0] ?? null;
}

export const activityFor = (jobId: number, publicOnly: boolean) =>
  sql<ActivityRow>(
    `select id, at, actor, message, public from activity where job_id = $1 ${publicOnly ? "and public" : ""} order by at desc, id desc`,
    [jobId],
  );

export const invoicesFor = (jobId: number) =>
  sql<InvoiceRow>(`select ${INVOICE_COLS} from invoices i join jobs j on j.id = i.job_id where i.job_id = $1 order by i.id`, [jobId]);

export const pointsFor = (jobId: number) =>
  sql<PointRow>(
    "select id, point_code, easting, northing, rl, remark, captured_at, crew_id from survey_points where job_id = $1 order by captured_at, id",
    [jobId],
  );

export async function crewById(id: string) {
  return (
    (await sql<CrewRow & { pin_hash: string | null }>(
      "select id, lead, phone, kit, pin_hash, pin_hash is not null as has_pin from crews where id = $1",
      [id],
    ))[0] ?? null
  );
}

export async function logActivity(jobId: number, actor: "client" | "office" | "field", message: string, isPublic = true) {
  await sql("insert into activity (job_id, actor, message, public) values ($1, $2, $3, $4)", [jobId, actor, message, isPublic]);
}

/** Dates and times shown in India Standard Time. */
export const ist = (d: Date | string, withTime = true) =>
  new Date(d).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
