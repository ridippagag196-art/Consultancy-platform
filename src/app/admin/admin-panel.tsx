"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Lockup } from "@/components/brand";
import { RATES_ARE_PLACEHOLDERS, SERVICES, STAGES, UNIT_LABEL, inr, type Stage } from "@/lib/data";
import { STAGE_STYLE } from "@/lib/stage-style";
import { adminLogout, assignCrew, saveCrew, setInvoiceStatus, setStage } from "./actions";

export type AdminJob = {
  id: number;
  ref: string;
  client: string;
  phone: string;
  clientType: string;
  service: string;
  site: string;
  stage: Stage;
  crew: string | null;
  estimate: number;
  received: string;
};
type Crew = { id: string; lead: string; phone: string; kit: string; has_pin: boolean };
type Invoice = { id: number; ref: string; job_ref: string; client_name: string; amount: number; status: string; issued_at: string };

const SECTIONS = ["Enquiries & jobs", "Field crews", "Invoices", "Rates & services", "Clients"] as const;
const submitOnChange = (e: React.ChangeEvent<HTMLSelectElement>) => e.currentTarget.form?.requestSubmit();

export function AdminPanel({ jobs, crews, invoices }: { jobs: AdminJob[]; crews: Crew[]; invoices: Invoice[] }) {
  const [filter, setFilter] = useState<"All" | Stage>("All");
  const [section, setSection] = useState<(typeof SECTIONS)[number]>("Enquiries & jobs");

  const shown = filter === "All" ? jobs : jobs.filter((j) => j.stage === filter);
  const count = (s: Stage) => jobs.filter((j) => j.stage === s).length;
  const due = invoices.filter((i) => i.status !== "Paid").reduce((a, i) => a + i.amount, 0);

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="flex flex-col bg-navy p-5 text-white md:w-60 md:flex-none">
        <Link href="/" aria-label="RAiOSH home">
          <Lockup onDark sub="Office admin" />
        </Link>
        <nav aria-label="Admin" className="mt-8 flex flex-wrap gap-1 md:flex-col">
          {SECTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSection(s)}
              aria-current={section === s ? "page" : undefined}
              className={`min-h-11 rounded-md px-3 text-left text-sm font-medium ${
                section === s ? "bg-white/10 text-gold" : "text-mist hover:bg-white/5 hover:text-white"
              }`}
            >
              {s}
            </button>
          ))}
        </nav>
        <form action={adminLogout} className="mt-6 md:mt-auto">
          <button className="min-h-11 w-full rounded-md border border-white/20 px-3 text-sm text-mist hover:bg-white/5 hover:text-white">
            Sign out
          </button>
        </form>
      </aside>

      <main className="min-w-0 flex-1 p-5 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-extrabold text-navy">{section}</h1>
          <Link href="/quote" className="rounded-lg bg-gold px-4 py-2.5 font-semibold text-navy hover:bg-[#e6c36a]">
            New job
          </Link>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            ["New enquiries", count("Enquiry")],
            ["Crews in field", new Set(jobs.filter((j) => j.stage === "Field survey" && j.crew).map((j) => j.crew)).size],
            ["Awaiting QC", count("QC check")],
            ["Invoices due", inr(due)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-line bg-white p-4">
              <dt className="text-sm text-muted">{k}</dt>
              <dd className="mt-1 font-display text-2xl font-bold text-navy">{v}</dd>
            </div>
          ))}
        </dl>

        {section === "Enquiries & jobs" && (
          <section className="mt-6 rounded-xl border border-line bg-white">
            <div role="group" aria-label="Filter by stage" className="flex flex-wrap gap-2 p-4">
              {(["All", ...STAGES] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={`min-h-10 rounded-full px-4 text-sm font-medium ${
                    filter === f ? "bg-teal text-white" : "bg-paper text-ink hover:bg-teal-50"
                  }`}
                >
                  {f}
                  {f !== "All" && <span className="ml-1 opacity-70">{count(f)}</span>}
                </button>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-paper text-xs text-muted">
                  <tr>
                    {["Ref", "Client", "Service", "Site", "Estimate", "Stage", "Crew"].map((h) => (
                      <th key={h} scope="col" className="px-4 py-3 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((j) => (
                    <tr key={j.id} className="border-t border-line align-top">
                      <th scope="row" className="px-4 py-3 font-mono text-xs font-medium">
                        <Link href={`/admin/jobs/${j.ref}`}>{j.ref}</Link>
                        <span className="mt-1 block font-sans font-normal text-muted">{j.received}</span>
                      </th>
                      <td className="px-4 py-3">
                        {j.client}
                        <span className="block text-xs text-muted">
                          {j.clientType || "–"} · {j.phone}
                        </span>
                      </td>
                      <td className="px-4 py-3">{j.service}</td>
                      <td className="px-4 py-3 text-muted">{j.site}</td>
                      <td className="px-4 py-3">{inr(j.estimate)}</td>
                      <td className="px-4 py-3">
                        <StageSelect jobId={j.id} jobRef={j.ref} stage={j.stage} />
                      </td>
                      <td className="px-4 py-3">
                        <CrewSelect jobId={j.id} jobRef={j.ref} crew={j.crew} crews={crews} />
                      </td>
                    </tr>
                  ))}
                  {shown.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-muted">
                        {jobs.length === 0
                          ? "No enquiries yet. They appear here as soon as a client submits the quote form."
                          : "No jobs at this stage."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {section === "Field crews" && (
          <section className="mt-6 grid gap-4 lg:grid-cols-2">
            {crews.map((c) => (
              <CrewCard key={c.id} crew={c} active={jobs.filter((j) => j.crew === c.id && j.stage !== "Delivered").map((j) => j.ref)} />
            ))}
            <CrewCard />
          </section>
        )}

        {section === "Invoices" && (
          <section className="mt-6 overflow-x-auto rounded-xl border border-line bg-white">
            <p className="p-4 text-sm text-muted">Raise a new invoice from the job&apos;s page (click its reference).</p>
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-paper text-xs text-muted">
                <tr>
                  {["Invoice", "Job", "Client", "Issued", "Amount", "Status"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoices.map((i) => (
                  <tr key={i.id} className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-mono text-xs font-medium">
                      {i.ref}
                    </th>
                    <td className="px-4 py-3 font-mono text-xs">
                      <Link href={`/admin/jobs/${i.job_ref}`}>{i.job_ref}</Link>
                    </td>
                    <td className="px-4 py-3">{i.client_name}</td>
                    <td className="px-4 py-3 text-muted">{i.issued_at}</td>
                    <td className="px-4 py-3">{inr(i.amount)}</td>
                    <td className="px-4 py-3">
                      <InvoiceStatus id={i.id} invoiceRef={i.ref} status={i.status} />
                    </td>
                  </tr>
                ))}
                {invoices.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted">
                      No invoices yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        )}

        {section === "Rates & services" && (
          <section className="mt-6 overflow-x-auto rounded-xl border border-line bg-white">
            {RATES_ARE_PLACEHOLDERS && (
              <p className="m-4 rounded-lg bg-gold-50 p-3 text-sm text-gold-ink">
                These rates are placeholders. Send the real rates and they&apos;ll be updated; quotes use them straight away.
              </p>
            )}
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-paper text-xs text-muted">
                <tr>
                  {["Code", "Service", "Rate", "Mobilisation"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SERVICES.map((s) => (
                  <tr key={s.id} className="border-t border-line">
                    <td className="px-4 py-3 font-mono text-xs">{s.code}</td>
                    <td className="px-4 py-3">{s.name}</td>
                    <td className="px-4 py-3">
                      {inr(s.rate)} / {UNIT_LABEL[s.unit]}
                    </td>
                    <td className="px-4 py-3">{inr(s.mobilisation)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {section === "Clients" && <Clients jobs={jobs} />}
      </main>
    </div>
  );
}

export function StageSelect({ jobId, jobRef, stage }: { jobId: number; jobRef: string; stage: Stage }) {
  return (
    <form action={setStage}>
      <input type="hidden" name="jobId" value={jobId} />
      <select
        name="stage"
        aria-label={`Stage for ${jobRef}`}
        key={stage}
        defaultValue={stage}
        onChange={submitOnChange}
        className={`min-h-10 rounded-full border-0 px-3 text-xs font-semibold ${STAGE_STYLE[stage]}`}
      >
        {STAGES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
    </form>
  );
}

export function CrewSelect({ jobId, jobRef, crew, crews }: { jobId: number; jobRef: string; crew: string | null; crews: { id: string }[] }) {
  return (
    <form action={assignCrew}>
      <input type="hidden" name="jobId" value={jobId} />
      <select
        name="crew"
        aria-label={`Crew for ${jobRef}`}
        key={crew ?? ""}
        defaultValue={crew ?? ""}
        onChange={submitOnChange}
        className={`min-h-10 rounded-md border px-2 text-sm ${crew ? "border-line bg-white" : "border-gold bg-gold-50 font-semibold text-gold-ink"}`}
      >
        <option value="">Assign crew</option>
        {crews.map((c) => (
          <option key={c.id} value={c.id}>
            {c.id}
          </option>
        ))}
      </select>
    </form>
  );
}

export function InvoiceStatus({ id, invoiceRef, status }: { id: number; invoiceRef: string; status: string }) {
  return (
    <form action={setInvoiceStatus}>
      <input type="hidden" name="invoiceId" value={id} />
      <select
        name="status"
        aria-label={`Status of ${invoiceRef}`}
        key={status}
        defaultValue={status}
        onChange={submitOnChange}
        className="min-h-10 rounded-md border border-line px-2"
      >
        {["Due", "Advance paid", "Paid"].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </form>
  );
}

function Clients({ jobs }: { jobs: AdminJob[] }) {
  const byPhone = new Map<string, { name: string; phone: string; type: string; refs: string[] }>();
  for (const j of jobs) {
    const key = j.phone.replace(/\D/g, "").slice(-10);
    const c = byPhone.get(key) ?? { name: j.client, phone: j.phone, type: j.clientType, refs: [] };
    c.refs.push(j.ref);
    byPhone.set(key, c);
  }
  const clients = [...byPhone.values()];
  return (
    <section className="mt-6 overflow-x-auto rounded-xl border border-line bg-white">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="bg-paper text-xs text-muted">
          <tr>
            {["Client", "Phone", "Type", "Jobs"].map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {clients.map((c) => (
            <tr key={c.phone} className="border-t border-line">
              <th scope="row" className="px-4 py-3 font-medium">
                {c.name}
              </th>
              <td className="px-4 py-3">
                <a href={`tel:${c.phone}`}>{c.phone}</a>
              </td>
              <td className="px-4 py-3 text-muted">{c.type || "–"}</td>
              <td className="px-4 py-3 font-mono text-xs">
                {c.refs.map((r, i) => (
                  <span key={r}>
                    {i > 0 && ", "}
                    <Link href={`/admin/jobs/${r}`}>{r}</Link>
                  </span>
                ))}
              </td>
            </tr>
          ))}
          {clients.length === 0 && (
            <tr>
              <td colSpan={4} className="px-4 py-8 text-center text-muted">
                No clients yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}

function CrewCard({ crew, active }: { crew?: Crew; active?: string[] }) {
  const [msg, action, pending] = useActionState(saveCrew, null);
  const input = "w-full rounded-md border border-line px-3 py-2 text-sm focus:border-teal focus:outline-none";
  return (
    <form action={action} className="rounded-xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        {crew ? (
          <>
            <p className="font-display text-lg font-bold text-navy">{crew.id}</p>
            <input type="hidden" name="id" value={crew.id} />
            <p className="text-sm text-muted">{active?.length ? `On ${active.join(", ")}` : "Available"}</p>
          </>
        ) : (
          <label className="flex w-full flex-col gap-1 text-sm font-medium">
            Add a crew
            <input name="id" required placeholder="e.g. Crew D" className={input} />
          </label>
        )}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-medium">
          Lead surveyor
          <input name="lead" defaultValue={crew?.lead} className={input} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium">
          Phone
          <input name="phone" type="tel" defaultValue={crew?.phone} className={input} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium">
          Instruments
          <input name="kit" defaultValue={crew?.kit} className={input} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium">
          {crew?.has_pin ? "New field-app PIN (optional)" : "Field-app PIN (4–8 digits)"}
          <input name="pin" inputMode="numeric" pattern="\d{4,8}" autoComplete="off" className={`${input} font-mono`} />
        </label>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button disabled={pending} className="min-h-10 rounded-md bg-teal px-4 text-sm font-semibold text-white disabled:opacity-60">
          {crew ? "Save" : "Add crew"}
        </button>
        {crew && !crew.has_pin && <span className="text-xs font-semibold text-gold-ink">No PIN yet: crew can&apos;t sign in</span>}
        {msg && (
          <span role="status" className="text-sm text-teal">
            {msg}
          </span>
        )}
      </div>
    </form>
  );
}
