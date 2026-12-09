"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Badge, Wordmark } from "@/components/brand";
import { PinMap } from "@/components/maps";
import { MAP_CENTER } from "@/lib/data";
import { completeFieldWork, crewLogout } from "./actions";

export type FieldJob = {
  id: number;
  ref: string;
  service: string;
  stage: string;
  site: string;
  size: string;
  surveyNo: string;
  lat: number | null;
  lng: number | null;
  syncedPoints: number;
};

type Point = {
  deviceId: string;
  jobId: number;
  code: string;
  e: string;
  n: string;
  rl: string;
  remark: string;
  capturedAt: string;
  synced: boolean;
};

const STORAGE_KEY = "raiosh-field-points-v2";
const CHECKLIST = ["Base station set up", "Control points established", "Boundary & feature pickup", "Site photos & remarks"];

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

const time = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

export function FieldApp({ crew, jobs }: { crew: string; jobs: FieldJob[] }) {
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const [tab, setTab] = useState<"Job" | "Map" | "Log" | "Sync">("Job");
  const [jobId, setJobId] = useState<number | null>(jobs[0]?.id ?? null);
  const [points, setPoints] = useState<Point[]>([]);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");
  const [syncing, setSyncing] = useState(false);

  // Points live on the phone first, so capture works with no signal.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydrate from device storage
      if (saved) setPoints(JSON.parse(saved));
      const ticks = localStorage.getItem(`${STORAGE_KEY}-checklist`);
      if (ticks) setDone(JSON.parse(ticks));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(points));
    localStorage.setItem(`${STORAGE_KEY}-checklist`, JSON.stringify(done));
  }, [points, done, loaded]);

  const job = jobs.find((j) => j.id === jobId) ?? null;
  const jobPoints = points.filter((p) => p.jobId === jobId);
  const unsynced = points.filter((p) => !p.synced);
  const last = jobPoints[jobPoints.length - 1];

  const sync = useCallback(async () => {
    const queue = points.filter((p) => !p.synced);
    if (!queue.length) return;
    setSyncing(true);
    setSyncMsg("");
    const stored = new Set<string>();
    const errors: string[] = [];
    for (const id of [...new Set(queue.map((p) => p.jobId))]) {
      try {
        const res = await fetch("/api/field/points", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ jobId: id, points: queue.filter((p) => p.jobId === id) }),
        });
        const body = await res.json();
        if (!res.ok) errors.push(body.error ?? "Sync failed.");
        else (body.synced as string[]).forEach((d) => stored.add(d));
      } catch {
        errors.push("No connection to the server. Points are safe on this phone.");
      }
    }
    setPoints((all) => all.map((p) => (stored.has(p.deviceId) ? { ...p, synced: true } : p)));
    setSyncMsg(errors.length ? [...new Set(errors)].join(" ") : `${stored.size} point(s) uploaded.`);
    setSyncing(false);
  }, [points]);

  // Upload automatically when the phone gets signal back.
  useEffect(() => {
    const onOnline = () => void sync();
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [sync]);

  function capture(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!jobId) return;
    const f = new FormData(e.currentTarget);
    const p: Point = {
      deviceId: crypto.randomUUID(),
      jobId,
      code: `P-${String(jobPoints.length + (job?.syncedPoints ?? 0) + 1).padStart(3, "0")}`,
      e: String(f.get("e")),
      n: String(f.get("n")),
      rl: String(f.get("rl")),
      remark: String(f.get("remark") || ""),
      capturedAt: new Date().toISOString(),
      synced: false,
    };
    setPoints([...points, p]);
    e.currentTarget.reset();
    (e.currentTarget.elements.namedItem("e") as HTMLInputElement | null)?.focus();
  }

  function clearSynced() {
    setPoints(points.filter((p) => !p.synced));
  }

  const input = "w-full rounded-lg border border-line bg-white px-3 py-2.5 font-mono text-sm focus:border-teal focus:outline-none";
  const checkKey = (i: number) => `${jobId}:${i}`;

  return (
    <div className="flex min-h-dvh w-full max-w-[420px] flex-col bg-paper sm:min-h-[844px] sm:overflow-hidden sm:rounded-[28px] sm:shadow-2xl">
      <header className="flex items-center justify-between gap-2 bg-navy px-4 py-3 text-white">
        <span className="flex items-center gap-2">
          <Badge size={30} />
          <Wordmark onDark className="text-lg" />
          <span className="text-sm font-semibold text-gold">{crew}</span>
        </span>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${online ? "bg-teal text-white" : "bg-gold text-navy"}`} role="status">
          {online ? "Online" : "Offline"} · {unsynced.length} to sync
        </span>
      </header>

      <main className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
        {jobs.length === 0 ? (
          <section className="rounded-xl border border-line bg-white p-4">
            <h1 className="font-display text-lg font-bold text-navy">No jobs assigned</h1>
            <p className="mt-1 text-sm text-muted">The office assigns jobs to {crew} from the admin panel. Pull down or reopen to refresh.</p>
          </section>
        ) : (
          <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
            Job
            <select
              value={jobId ?? ""}
              onChange={(e) => setJobId(Number(e.target.value))}
              className="min-h-12 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-ink"
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.ref} · {j.service} · {j.site}
                </option>
              ))}
            </select>
          </label>
        )}

        {job && tab === "Job" && (
          <>
            <section className="rounded-xl bg-teal p-4 text-white">
              <p className="font-mono text-xs text-gold">
                {job.ref} · {job.service.toUpperCase()}
              </p>
              <h1 className="mt-1 font-display text-xl font-bold">{job.site || "Site"}</h1>
              <p className="mt-1 text-sm text-mist">
                {job.size}
                {job.surveyNo && ` · Sy.No ${job.surveyNo}`}
              </p>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[
                  ["On server", job.syncedPoints],
                  ["On phone", jobPoints.filter((p) => !p.synced).length],
                  ["Stage", job.stage === "Field survey" ? "Field" : "Ready"],
                ].map(([k, v]) => (
                  <div key={k} className="flex flex-col-reverse rounded-lg bg-white/10 py-2">
                    <dt className="text-xs text-mist">{k}</dt>
                    <dd className="font-display text-lg font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="rounded-xl border border-line bg-white p-4">
              <h2 className="font-display font-bold text-navy">Capture point</h2>
              <p className="mt-1 font-mono text-xs text-muted">
                Last: {last ? `${last.code} · E ${last.e} N ${last.n} · RL ${last.rl} m` : "none yet on this phone"}
              </p>
              <form onSubmit={capture} className="mt-3 grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1 text-xs font-medium">
                  Easting
                  <input name="e" required inputMode="decimal" pattern="-?\d+(\.\d+)?" className={input} />
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium">
                  Northing
                  <input name="n" required inputMode="decimal" pattern="-?\d+(\.\d+)?" className={input} />
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium">
                  RL (m)
                  <input name="rl" required inputMode="decimal" pattern="-?\d+(\.\d+)?" className={input} />
                </label>
                <label className="col-span-3 flex flex-col gap-1 text-xs font-medium">
                  Code / remark
                  <input name="remark" placeholder="e.g. BND, TREE, EP" className={input} />
                </label>
                <button type="submit" className="col-span-3 min-h-12 rounded-lg bg-gold font-semibold text-navy hover:bg-[#e6c36a]">
                  Save point
                </button>
              </form>
            </section>

            <section className="rounded-xl border border-line bg-white p-4">
              <h2 className="font-display font-bold text-navy">Checklist</h2>
              <ul className="mt-2 flex flex-col">
                {CHECKLIST.map((c, i) => (
                  <li key={c}>
                    <label className="flex min-h-11 items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        className="size-5 accent-teal"
                        checked={!!done[checkKey(i)]}
                        onChange={() => setDone({ ...done, [checkKey(i)]: !done[checkKey(i)] })}
                      />
                      <span className={done[checkKey(i)] ? "text-muted line-through" : ""}>{c}</span>
                    </label>
                  </li>
                ))}
              </ul>
              {job.stage === "Field survey" && (
                <form
                  action={completeFieldWork}
                  onSubmit={(e) => {
                    if (jobPoints.some((p) => !p.synced)) {
                      e.preventDefault();
                      setTab("Sync");
                      setSyncMsg("Sync all points before marking field work complete.");
                    }
                  }}
                  className="mt-3"
                >
                  <input type="hidden" name="jobId" value={job.id} />
                  <button className="min-h-12 w-full rounded-lg border border-teal font-semibold text-teal">Field work complete</button>
                </form>
              )}
            </section>
          </>
        )}

        {job && tab === "Map" && (
          <div className="relative z-0 h-[480px] overflow-hidden rounded-xl border border-line">
            {job.lat != null && job.lng != null ? (
              <PinMap pin={[job.lat, job.lng]} onPick={() => {}} />
            ) : (
              <PinMap pin={MAP_CENTER} onPick={() => {}} />
            )}
          </div>
        )}
        {job && tab === "Map" && job.lat != null && job.lng != null && (
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${job.lat},${job.lng}`}
            target="_blank"
            rel="noreferrer"
            className="min-h-12 rounded-lg bg-teal py-3 text-center font-semibold text-white no-underline"
          >
            Directions to site
          </a>
        )}

        {tab === "Log" && (
          <section className="rounded-xl border border-line bg-white p-4">
            <h2 className="font-display font-bold text-navy">Points on this phone</h2>
            {jobPoints.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No points for this job on this phone.</p>
            ) : (
              <ul className="mt-2 flex flex-col font-mono text-xs">
                {[...jobPoints].reverse().map((p) => (
                  <li key={p.deviceId} className="flex justify-between gap-2 border-b border-line py-2 last:border-0">
                    <span>
                      {p.code} · E {p.e} N {p.n} RL {p.rl} {p.remark && `· ${p.remark}`}
                    </span>
                    <span className={p.synced ? "text-teal" : "text-gold-ink"}>{p.synced ? "synced" : time(p.capturedAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {tab === "Sync" && (
          <section className="rounded-xl border border-line bg-white p-4">
            <h2 className="font-display font-bold text-navy">Sync</h2>
            <p className="mt-2 text-sm text-muted">
              Points are saved on this phone and uploaded when you have signal. {unsynced.length} point(s) waiting.
            </p>
            <button
              type="button"
              onClick={sync}
              disabled={!online || unsynced.length === 0 || syncing}
              className="mt-4 min-h-12 w-full rounded-lg bg-teal font-semibold text-white disabled:opacity-50"
            >
              {syncing ? "Uploading…" : online ? "Sync now" : "Waiting for signal…"}
            </button>
            {syncMsg && (
              <p role="status" className="mt-3 text-sm font-medium text-navy">
                {syncMsg}
              </p>
            )}
            {points.some((p) => p.synced) && (
              <button type="button" onClick={clearSynced} className="mt-3 min-h-11 w-full rounded-lg border border-line text-sm">
                Clear uploaded points from this phone
              </button>
            )}
            <form action={crewLogout} className="mt-6 border-t border-line pt-4">
              <button
                className="min-h-11 w-full rounded-lg text-sm text-muted"
                onClick={(e) => {
                  if (unsynced.length && !confirm(`${unsynced.length} point(s) are not uploaded yet. They stay on this phone. Sign out?`))
                    e.preventDefault();
                }}
              >
                Sign out
              </button>
            </form>
          </section>
        )}
      </main>

      <nav aria-label="Field app" className="grid grid-cols-4 border-t border-line bg-white">
        {(["Job", "Map", "Log", "Sync"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            aria-current={tab === t ? "page" : undefined}
            className={`min-h-14 text-sm font-semibold ${tab === t ? "border-t-2 border-gold text-navy" : "text-muted"}`}
          >
            {t}
          </button>
        ))}
      </nav>
    </div>
  );
}
