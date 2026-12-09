import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";
import { inr } from "@/lib/data";
import { activityFor, crewById, invoicesFor, ist, jobByRef, listCrews, pointsFor } from "@/lib/jobs";
import { AdminLogin } from "../../login";
import { CrewSelect, InvoiceStatus, StageSelect } from "../../admin-panel";
import { addNote, createInvoice } from "../../actions";
import { CopyButton } from "./copy-button";

export const metadata = { title: "Job · RAiOSH admin", robots: { index: false } };

export default function JobPage({ params }: { params: Promise<{ ref: string }> }) {
  return (
    <Suspense fallback={<p className="p-8 text-muted">Loading…</p>}>
      <Job params={params} />
    </Suspense>
  );
}

const box = "rounded-xl border border-line bg-white p-6";
const h2 = "font-display text-lg font-bold text-navy";
const input = "rounded-md border border-line px-3 py-2 text-sm focus:border-teal focus:outline-none";

async function Job({ params }: { params: Promise<{ ref: string }> }) {
  if ((await getSession())?.role !== "admin") return <AdminLogin />;
  const { ref } = await params;
  const job = await jobByRef(decodeURIComponent(ref));
  if (!job) notFound();

  const [log, invoices, points, crews, crew] = await Promise.all([
    activityFor(job.id, false),
    invoicesFor(job.id),
    pointsFor(job.id),
    listCrews(),
    job.crew_id ? crewById(job.crew_id) : null,
  ]);

  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const trackUrl = `${origin}/track/${job.track_token}`;
  const waPhone = job.phone.replace(/\D/g, "").slice(-10);
  const waText = `RAiOSH Engineering & Consultancy: your enquiry ${job.ref} is registered. Track progress here: ${trackUrl}`;

  const details: [string, React.ReactNode][] = [
    ["Client", `${job.client_name}${job.client_type ? ` (${job.client_type})` : ""}`],
    ["Phone", <a key="p" href={`tel:${job.phone}`}>{job.phone}</a>],
    ["Email", job.email ? <a key="e" href={`mailto:${job.email}`}>{job.email}</a> : "–"],
    ["Service", job.service_name],
    ["Quantity", `${Number(job.quantity)} ${job.unit}`],
    ["Village / mandal", [job.village, job.mandal].filter(Boolean).join(", ") || "–"],
    ["Survey no.", job.survey_no || "–"],
    [
      "Site pin",
      job.lat != null && job.lng != null ? (
        <a key="m" href={`https://www.google.com/maps?q=${job.lat},${job.lng}`} target="_blank" rel="noreferrer">
          {job.lat.toFixed(5)}, {job.lng.toFixed(5)}
        </a>
      ) : (
        "–"
      ),
    ],
    ["Formats", job.formats.join(", ") || "–"],
    ["Needed by", job.needed_by ? ist(job.needed_by, false) : "–"],
    ["Estimate", inr(Number(job.estimate_inr))],
    ["Received", ist(job.created_at)],
  ];

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">
      <Link href="/admin" className="text-sm font-semibold">
        ← All jobs
      </Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold text-gold-ink">{job.ref}</p>
          <h1 className="font-display text-3xl font-extrabold text-navy">
            {job.client_name} · {job.service_name}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <StageSelect jobId={job.id} jobRef={job.ref} stage={job.stage} />
          <CrewSelect jobId={job.id} jobRef={job.ref} crew={job.crew_id} crews={crews} />
        </div>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-6">
          <section className={box}>
            <h2 className={h2}>Enquiry</h2>
            <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              {details.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line pb-2">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            {job.notes && <p className="mt-4 whitespace-pre-wrap rounded-lg bg-paper p-3 text-sm">{job.notes}</p>}
          </section>

          <section className={box}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className={h2}>Survey points ({points.length})</h2>
              {points.length > 0 && (
                <a href={`/admin/jobs/${job.ref}/points`} className="text-sm font-semibold" download>
                  Download CSV
                </a>
              )}
            </div>
            {points.length === 0 ? (
              <p className="mt-2 text-sm text-muted">
                No points yet. {crew ? `${crew.id} will sync them from the field app.` : "Assign a crew first."}
              </p>
            ) : (
              <div className="mt-3 max-h-80 overflow-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="sticky top-0 bg-paper text-muted">
                    <tr>
                      {["Point", "Easting", "Northing", "RL", "Code", "Captured"].map((x) => (
                        <th key={x} scope="col" className="px-2 py-2 font-semibold">
                          {x}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {points.map((p) => (
                      <tr key={p.id} className="border-t border-line">
                        <td className="px-2 py-1.5">{p.point_code}</td>
                        <td className="px-2 py-1.5">{p.easting}</td>
                        <td className="px-2 py-1.5">{p.northing}</td>
                        <td className="px-2 py-1.5">{p.rl}</td>
                        <td className="px-2 py-1.5">{p.remark}</td>
                        <td className="px-2 py-1.5 text-muted">{ist(p.captured_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className={box}>
            <h2 className={h2}>Activity</h2>
            <form action={addNote} className="mt-3 flex flex-col gap-2">
              <input type="hidden" name="jobId" value={job.id} />
              <label className="sr-only" htmlFor="note">
                Add an update
              </label>
              <textarea id="note" name="message" required rows={2} placeholder="Add an update…" className={input} />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="public" defaultChecked className="size-4 accent-teal" />
                  Show to the client
                </label>
                <button className="min-h-10 rounded-md bg-teal px-4 text-sm font-semibold text-white">Add update</button>
              </div>
            </form>
            <ol className="mt-4 flex flex-col">
              {log.map((l) => (
                <li key={l.id} className="grid grid-cols-[140px_1fr] gap-4 border-t border-line py-3 text-sm">
                  <span className="font-mono text-xs text-muted">
                    {ist(l.at)}
                    <span className="block capitalize">{l.actor}</span>
                  </span>
                  <span>
                    {l.message}
                    {!l.public && <span className="ml-2 rounded bg-paper px-2 py-0.5 text-xs text-muted">office only</span>}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="flex flex-col gap-6">
          <section className={box}>
            <h2 className={h2}>Client tracking link</h2>
            <p className="mt-2 break-all rounded-lg bg-paper p-3 font-mono text-xs">{trackUrl}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={trackUrl} />
              {waPhone.length === 10 && (
                <a
                  href={`https://wa.me/91${waPhone}?text=${encodeURIComponent(waText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-10 rounded-md bg-[#25D366] px-4 py-2 text-sm font-semibold text-navy no-underline"
                >
                  Send on WhatsApp
                </a>
              )}
              <a href={trackUrl} target="_blank" rel="noreferrer" className="min-h-10 rounded-md border border-line px-4 py-2 text-sm font-semibold">
                Open
              </a>
            </div>
          </section>

          <section className={box}>
            <h2 className={h2}>Invoices</h2>
            <ul className="mt-2 flex flex-col text-sm">
              {invoices.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2">
                  <span className="font-mono text-xs">{i.ref}</span>
                  <span>{inr(Number(i.amount_inr))}</span>
                  <InvoiceStatus id={i.id} invoiceRef={i.ref} status={i.status} />
                </li>
              ))}
            </ul>
            <form action={createInvoice} className="mt-3 grid grid-cols-[1fr_auto] gap-2">
              <input type="hidden" name="jobId" value={job.id} />
              <label className="col-span-2 flex flex-col gap-1 text-xs font-medium">
                Amount (₹, incl. GST)
                <input name="amount" required inputMode="decimal" className={input} />
              </label>
              <label className="sr-only" htmlFor="inv-status">
                Status
              </label>
              <select id="inv-status" name="status" className={input} defaultValue="Due">
                <option>Due</option>
                <option>Advance paid</option>
                <option>Paid</option>
              </select>
              <button className="min-h-10 rounded-md bg-gold px-4 text-sm font-semibold text-navy">Raise invoice</button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
