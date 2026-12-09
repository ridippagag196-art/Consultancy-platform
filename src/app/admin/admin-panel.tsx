"use client";

import Link from "next/link";
import { useState } from "react";
import { Lockup } from "@/components/brand";
import { CREWS, INVOICES, JOBS, type Job, type JobStatus } from "@/lib/data";

const FILTERS: ("All" | JobStatus)[] = ["All", "New", "In field", "QC", "Delivered"];

const STATUS_STYLE: Record<JobStatus, string> = {
  New: "bg-gold-50 text-gold-ink",
  "In field": "bg-teal-50 text-teal",
  QC: "bg-[#EDE9FE] text-[#5B21B6]",
  Delivered: "bg-navy text-white",
};

const SECTIONS = ["Enquiries & jobs", "Field crews", "Invoices", "Rates & services", "Clients"] as const;

export function AdminPanel() {
  const [jobs, setJobs] = useState<Job[]>(JOBS);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [section, setSection] = useState<(typeof SECTIONS)[number]>("Enquiries & jobs");

  const shown = filter === "All" ? jobs : jobs.filter((j) => j.status === filter);
  const count = (s: JobStatus) => jobs.filter((j) => j.status === s).length;

  function assign(id: string, crew: string) {
    setJobs(jobs.map((j) => (j.id === id ? { ...j, crew: crew || null, status: crew && j.status === "New" ? "In field" : j.status } : j)));
  }

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="bg-navy p-5 text-white md:w-60 md:flex-none">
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
      </aside>

      <main className="min-w-0 flex-1 p-5 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-extrabold text-navy">{section}</h1>
          <Link href="/quote" className="rounded-lg bg-gold px-4 py-2.5 font-semibold text-navy hover:bg-[#e6c36a]">
            New job
          </Link>
        </div>

        {/* KPIs */}
        <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            ["New enquiries", count("New")],
            ["Crews in field", new Set(jobs.filter((j) => j.status === "In field").map((j) => j.crew)).size],
            ["Awaiting QC", count("QC")],
            ["Invoices due", "₹ [AMOUNT]"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-line bg-white p-4">
              <dt className="text-sm text-muted">{k}</dt>
              <dd className="mt-1 font-display text-2xl font-bold text-navy">{v}</dd>
            </div>
          ))}
        </dl>

        {section === "Enquiries & jobs" && (
          <section className="mt-6 rounded-xl border border-line bg-white">
            <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2 p-4">
              {FILTERS.map((f) => (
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
                </button>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-paper text-xs text-muted">
                  <tr>
                    {["ID", "Client", "Service", "Site", "Status", "Crew"].map((h) => (
                      <th key={h} scope="col" className="px-4 py-3 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((j) => (
                    <tr key={j.id} className="border-t border-line">
                      <th scope="row" className="px-4 py-3 font-mono text-xs font-medium">
                        {j.id}
                      </th>
                      <td className="px-4 py-3">
                        {j.client}
                        <span className="block text-xs text-muted">{j.clientType}</span>
                      </td>
                      <td className="px-4 py-3">{j.service}</td>
                      <td className="px-4 py-3 text-muted">{j.site}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[j.status]}`}>{j.status}</span>
                      </td>
                      <td className="px-4 py-3">
                        <label className="sr-only" htmlFor={`crew-${j.id}`}>
                          Crew for {j.id}
                        </label>
                        <select
                          id={`crew-${j.id}`}
                          value={j.crew ?? ""}
                          onChange={(e) => assign(j.id, e.target.value)}
                          className={`min-h-10 rounded-md border px-2 text-sm ${
                            j.crew ? "border-line bg-white" : "border-gold bg-gold-50 font-semibold text-gold-ink"
                          }`}
                        >
                          <option value="">Assign crew</option>
                          {CREWS.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.id}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {shown.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-muted">
                        No jobs with this status.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {section === "Field crews" && (
          <section className="mt-6 grid gap-4 sm:grid-cols-2">
            {CREWS.map((c) => {
              const active = jobs.filter((j) => j.crew === c.id && j.status !== "Delivered");
              return (
                <div key={c.id} className="rounded-xl border border-line bg-white p-5">
                  <p className="font-display text-lg font-bold text-navy">{c.id}</p>
                  <p className="text-sm text-muted">
                    Lead {c.lead} · {c.kit}
                  </p>
                  <p className="mt-3 text-sm">
                    {active.length ? `On ${active.map((j) => j.id).join(", ")}` : "Available"}
                  </p>
                </div>
              );
            })}
          </section>
        )}

        {section === "Invoices" && (
          <section className="mt-6 overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-paper text-xs text-muted">
                <tr>
                  {["Invoice", "Job", "Client", "Amount", "Status"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {INVOICES.map((i) => (
                  <tr key={i.id} className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-mono text-xs font-medium">
                      {i.id}
                    </th>
                    <td className="px-4 py-3 font-mono text-xs">{i.job}</td>
                    <td className="px-4 py-3">{i.client}</td>
                    <td className="px-4 py-3">{i.amount}</td>
                    <td className="px-4 py-3">{i.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {(section === "Rates & services" || section === "Clients") && (
          <p className="mt-6 rounded-xl border border-dashed border-line bg-white p-8 text-muted">
            {section} will be managed here once the database is connected. Rates currently live in <code>src/lib/data.ts</code>.
          </p>
        )}
      </main>
    </div>
  );
}
