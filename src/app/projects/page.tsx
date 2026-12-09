import Link from "next/link";
import { PortalHeader } from "@/components/site-header";
import { DEMO_PROJECT as P, INVOICES, STAGES } from "@/lib/data";

export const metadata = { title: "My projects · RAiOSH" };

export default function ProjectsPage() {
  return (
    <>
      <PortalHeader active="projects" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold text-gold-ink">
              {P.id} · {P.service.toUpperCase()}
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-navy">
              {P.site}, {P.district}
            </h1>
            <p className="mt-1 text-muted">
              {P.area} · Deliverables: {P.formats.join(", ")}
            </p>
          </div>
          <span className="rounded-full bg-gold-50 px-4 py-2 text-sm font-semibold text-gold-ink">{STAGES[P.stageIndex]} in progress</span>
        </div>

        {/* Progress */}
        <section aria-labelledby="progress" className="mt-8 rounded-xl border border-line bg-white p-6">
          <h2 id="progress" className="font-display text-lg font-bold text-navy">
            Progress
          </h2>
          <ol className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {STAGES.map((name, i) => {
              const state = i < P.stageIndex ? "done" : i === P.stageIndex ? "now" : "next";
              return (
                <li key={name} className="flex flex-col gap-2" aria-current={state === "now" ? "step" : undefined}>
                  <span
                    className={`h-1.5 rounded-full ${state === "done" ? "bg-teal" : state === "now" ? "bg-gold" : "bg-line"}`}
                  />
                  <span className={`text-sm font-semibold ${state === "next" ? "text-muted" : "text-navy"}`}>
                    {state === "done" && <span className="sr-only">Done: </span>}
                    {name}
                  </span>
                  <span className="text-xs text-muted">{P.stageNotes[i]}</span>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[340px_1fr]">
          {/* Field team */}
          <section aria-labelledby="team" className="rounded-xl border border-line bg-white p-6">
            <h2 id="team" className="font-display text-lg font-bold text-navy">
              Field team
            </h2>
            <div className="mt-4 flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-full bg-navy font-display font-bold text-gold">
                {P.team.initials}
              </span>
              <span>
                <span className="block font-semibold">{P.team.lead}</span>
                <span className="block text-sm text-muted">
                  {P.team.role} · {P.team.phone}
                </span>
              </span>
            </div>
            <dl className="mt-5 flex flex-col gap-2 text-sm">
              {[
                ["Instruments", P.team.instruments],
                ["Site visit", P.team.visit],
                ["Points captured", P.team.points],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line pb-2 last:border-0">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <a href={`tel:${P.team.phone}`} className="mt-5 block rounded-lg border border-teal px-4 py-3 text-center font-semibold text-teal hover:bg-teal-50">
              Message the team
            </a>
          </section>

          {/* Activity */}
          <section aria-labelledby="activity" className="rounded-xl border border-line bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="activity" className="font-display text-lg font-bold text-navy">
                Activity
              </h2>
              <Link href="/projects/deliverables" className="text-sm font-semibold">
                View deliverables →
              </Link>
            </div>
            <ol className="mt-4 flex flex-col">
              {P.log.map((l, i) => (
                <li key={i} className="grid grid-cols-[120px_1fr] gap-4 border-b border-line py-3 text-sm last:border-0">
                  <span className="font-mono text-xs text-muted">{l.when}</span>
                  <span>{l.what}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section id="invoices" aria-labelledby="inv" className="mt-6 rounded-xl border border-line bg-white p-6">
          <h2 id="inv" className="font-display text-lg font-bold text-navy">
            Invoices
          </h2>
          <ul className="mt-3 flex flex-col text-sm">
            {INVOICES.slice(1, 2).map((i) => (
              <li key={i.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span className="font-mono">{i.id}</span>
                <span>{i.amount}</span>
                <span className="text-muted">{i.status}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
