import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortalHeader } from "@/components/site-header";
import { CONTACT, STAGES, inr } from "@/lib/data";
import { activityFor, crewById, invoicesFor, ist, jobByToken, pointsFor } from "@/lib/jobs";

export const metadata = { title: "Project tracking · RAiOSH", robots: { index: false } };

export default function TrackPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <>
      <PortalHeader active="projects" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
        <Suspense fallback={<p className="text-muted">Loading your project…</p>}>
          <Project params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function Project({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const job = await jobByToken(token);
  if (!job) notFound();

  const [log, invoices, points, crew] = await Promise.all([
    activityFor(job.id, true),
    invoicesFor(job.id),
    pointsFor(job.id),
    job.crew_id ? crewById(job.crew_id) : null,
  ]);
  const stageIndex = STAGES.indexOf(job.stage);
  const delivered = job.stage === "Delivered";
  const site = [job.village, job.mandal].filter(Boolean).join(", ") || "Site";

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold text-gold-ink">
            {job.ref} · {job.service_name.toUpperCase()}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-navy">{site}</h1>
          <p className="mt-1 text-muted">
            {Number(job.quantity)} {job.unit}
            {job.survey_no && ` · Sy.No ${job.survey_no}`}
            {job.formats.length > 0 && ` · Deliverables: ${job.formats.join(", ")}`}
          </p>
        </div>
        <span className={`rounded-full px-4 py-2 text-sm font-semibold ${delivered ? "bg-navy text-white" : "bg-gold-50 text-gold-ink"}`}>
          {delivered ? "Delivered" : `${job.stage} in progress`}
        </span>
      </div>

      <section aria-labelledby="progress" className="mt-8 rounded-xl border border-line bg-white p-6">
        <h2 id="progress" className="font-display text-lg font-bold text-navy">
          Progress
        </h2>
        <ol className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {STAGES.map((name, i) => {
            const state = i < stageIndex || delivered ? "done" : i === stageIndex ? "now" : "next";
            return (
              <li key={name} className="flex flex-col gap-2" aria-current={state === "now" ? "step" : undefined}>
                <span className={`h-1.5 rounded-full ${state === "done" ? "bg-teal" : state === "now" ? "bg-gold" : "bg-line"}`} />
                <span className={`text-sm font-semibold ${state === "next" ? "text-muted" : "text-navy"}`}>
                  {state === "done" && <span className="sr-only">Done: </span>}
                  {name}
                </span>
                {i === 0 && <span className="text-xs text-muted">Received {ist(job.created_at, false)}</span>}
              </li>
            );
          })}
        </ol>
      </section>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[340px_1fr]">
        <section aria-labelledby="team" className="rounded-xl border border-line bg-white p-6">
          <h2 id="team" className="font-display text-lg font-bold text-navy">
            Field team
          </h2>
          {crew ? (
            <>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-full bg-navy font-display font-bold text-gold">
                  {initials(crew.lead || crew.id)}
                </span>
                <span>
                  <span className="block font-semibold">{crew.lead || crew.id}</span>
                  <span className="block text-sm text-muted">
                    {crew.id}
                    {crew.phone && ` · ${crew.phone}`}
                  </span>
                </span>
              </div>
              <dl className="mt-5 flex flex-col gap-2 text-sm">
                {[
                  ["Instruments", crew.kit || "–"],
                  ["Points captured", String(points.length)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-line pb-2 last:border-0">
                    <dt className="text-muted">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              {crew.phone && (
                <a href={`tel:${crew.phone}`} className="mt-5 block rounded-lg border border-teal px-4 py-3 text-center font-semibold text-teal hover:bg-teal-50">
                  Call the team
                </a>
              )}
            </>
          ) : (
            <p className="mt-3 text-sm text-muted">A survey crew will be assigned once the quote is approved.</p>
          )}
          <p className="mt-5 border-t border-line pt-4 text-sm text-muted">
            Questions? Call the office on {CONTACT.phone}.
          </p>
        </section>

        <section aria-labelledby="activity" className="rounded-xl border border-line bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="activity" className="font-display text-lg font-bold text-navy">
              Activity
            </h2>
            <Link href="/projects/deliverables" className="text-sm font-semibold">
              See sample deliverables →
            </Link>
          </div>
          <ol className="mt-4 flex flex-col">
            {log.map((l) => (
              <li key={l.id} className="grid grid-cols-[150px_1fr] gap-4 border-b border-line py-3 text-sm last:border-0">
                <span className="font-mono text-xs text-muted">{ist(l.at)}</span>
                <span>{l.message}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section id="invoices" aria-labelledby="inv" className="mt-6 rounded-xl border border-line bg-white p-6">
        <h2 id="inv" className="font-display text-lg font-bold text-navy">
          Quote &amp; invoices
        </h2>
        <p className="mt-2 text-sm text-muted">
          Indicative estimate at enquiry: <strong className="text-ink">{inr(Number(job.estimate_inr))}</strong> (incl. GST). The final
          quote is confirmed after a site check.
        </p>
        {invoices.length > 0 && (
          <ul className="mt-3 flex flex-col text-sm">
            {invoices.map((i) => (
              <li key={i.id} className="flex flex-wrap justify-between gap-2 border-t border-line py-2">
                <span className="font-mono">{i.ref}</span>
                <span>{inr(Number(i.amount_inr))}</span>
                <span className="text-muted">{i.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function initials(name: string) {
  const w = name.replace(/[^\p{L}\s]/gu, "").trim().split(/\s+/).filter(Boolean);
  return (w.length ? w.slice(0, 2).map((x) => x[0]) : ["R"]).join("").toUpperCase();
}
