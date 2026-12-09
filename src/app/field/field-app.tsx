"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Badge, Wordmark } from "@/components/brand";
import { LayerMap } from "@/components/maps";

type Point = { id: string; e: string; n: string; rl: string; code: string; at: string; synced: boolean };

const STORAGE_KEY = "raiosh-field-points";
const CHECKLIST = ["Base station set up", "Control points CP-01 to CP-03", "Boundary & feature pickup", "Site photos & remarks"];

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

export function FieldApp() {
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const [tab, setTab] = useState<"Job" | "Map" | "Log" | "Sync">("Job");
  const [points, setPoints] = useState<Point[]>([]);
  const [photos, setPhotos] = useState(0);
  const [done, setDone] = useState<boolean[]>([true, true, false, false]);
  const [loaded, setLoaded] = useState(false);

  // Points are kept on the device so capture works with no signal.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydrate from device storage
      if (saved) setPoints(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(points));
  }, [points, loaded]);

  const pending = points.filter((p) => !p.synced).length + photos;
  const last = points[points.length - 1];

  function capture(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const p: Point = {
      id: `P-${String(points.length + 1).padStart(3, "0")}`,
      e: String(f.get("e")),
      n: String(f.get("n")),
      rl: String(f.get("rl")),
      code: String(f.get("code") || ""),
      at: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      synced: false,
    };
    setPoints([...points, p]);
    e.currentTarget.reset();
  }

  function sync() {
    // Placeholder: POST unsynced points + photos to the server, then mark them synced.
    setPoints(points.map((p) => ({ ...p, synced: true })));
    setPhotos(0);
  }

  const input = "w-full rounded-lg border border-line bg-white px-3 py-2.5 font-mono text-sm focus:border-teal focus:outline-none";

  return (
    <div className="flex min-h-dvh w-full max-w-[420px] flex-col bg-paper sm:min-h-[844px] sm:overflow-hidden sm:rounded-[28px] sm:shadow-2xl">
      {/* App bar */}
      <header className="flex items-center justify-between bg-navy px-4 py-3 text-white">
        <span className="flex items-center gap-2">
          <Badge size={30} />
          <Wordmark onDark className="text-lg" />
          <span className="text-sm font-semibold text-gold">Field</span>
        </span>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${online ? "bg-teal text-white" : "bg-gold text-navy"}`}
          role="status"
        >
          {online ? "Online" : "Offline"} · {pending} to sync
        </span>
      </header>

      <main className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
        {tab === "Job" && (
          <>
            <section className="rounded-xl bg-teal p-4 text-white">
              <p className="font-mono text-xs text-gold">[PRJ-ID] · TOPO</p>
              <h1 className="mt-1 font-display text-xl font-bold">[SITE NAME]</h1>
              <p className="mt-1 text-sm text-mist">Base: CP-01 · Fix: RTK fixed · ±[x] cm</p>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[
                  ["Points", points.length],
                  ["Photos", photos],
                  ["Control", "3 / 5"],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-white/10 py-2">
                    <dd className="font-display text-lg font-bold">{v}</dd>
                    <dt className="text-xs text-mist">{k}</dt>
                  </div>
                ))}
              </dl>
            </section>

            <section className="rounded-xl border border-line bg-white p-4">
              <h2 className="font-display font-bold text-navy">Today&apos;s checklist</h2>
              <ul className="mt-2 flex flex-col">
                {CHECKLIST.map((c, i) => (
                  <li key={c}>
                    <label className="flex min-h-11 items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        className="size-5 accent-teal"
                        checked={done[i]}
                        onChange={() => setDone(done.map((d, j) => (j === i ? !d : d)))}
                      />
                      <span className={done[i] ? "text-muted line-through" : ""}>{c}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border border-line bg-white p-4">
              <h2 className="font-display font-bold text-navy">Capture point</h2>
              <p className="mt-1 font-mono text-xs text-muted">
                Last: {last ? `${last.id} · E ${last.e} N ${last.n} · RL ${last.rl} m` : "none yet"}
              </p>
              <form onSubmit={capture} className="mt-3 grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1 text-xs font-medium">
                  Easting
                  <input name="e" required inputMode="decimal" placeholder="312480.25" className={input} />
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium">
                  Northing
                  <input name="n" required inputMode="decimal" placeholder="1848932.10" className={input} />
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium">
                  RL (m)
                  <input name="rl" required inputMode="decimal" placeholder="[x]" className={input} />
                </label>
                <label className="col-span-3 flex flex-col gap-1 text-xs font-medium">
                  Code / remark
                  <input name="code" placeholder="e.g. BND, TREE, EP" className={input} />
                </label>
                <button type="submit" className="col-span-2 min-h-12 rounded-lg bg-gold font-semibold text-navy hover:bg-[#e6c36a]">
                  Capture point
                </button>
                <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-lg border border-teal text-sm font-semibold text-teal">
                  + Photo
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    multiple
                    className="sr-only"
                    onChange={(e) => setPhotos(photos + (e.target.files?.length ?? 0))}
                  />
                </label>
              </form>
            </section>
          </>
        )}

        {tab === "Map" && (
          <div className="relative z-0 h-[560px] overflow-hidden rounded-xl border border-line">
            <LayerMap visible={{ boundary: true, contours: false, points: true, ert: false, parcels: true }} />
          </div>
        )}

        {tab === "Log" && (
          <section className="rounded-xl border border-line bg-white p-4">
            <h2 className="font-display font-bold text-navy">Captured points</h2>
            {points.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No points yet. Capture one from the Job tab.</p>
            ) : (
              <ul className="mt-2 flex flex-col font-mono text-xs">
                {[...points].reverse().map((p) => (
                  <li key={p.id} className="flex justify-between gap-2 border-b border-line py-2 last:border-0">
                    <span>
                      {p.id} · E {p.e} N {p.n} RL {p.rl} {p.code && `· ${p.code}`}
                    </span>
                    <span className={p.synced ? "text-teal" : "text-gold-ink"}>{p.synced ? "synced" : p.at}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {tab === "Sync" && (
          <section className="rounded-xl border border-line bg-white p-4">
            <h2 className="font-display font-bold text-navy">Offline sync</h2>
            <p className="mt-2 text-sm text-muted">
              Points and photos are saved on this phone and uploaded when you have signal. {pending} item(s) waiting.
            </p>
            <button
              type="button"
              onClick={sync}
              disabled={!online || pending === 0}
              className="mt-4 min-h-12 w-full rounded-lg bg-teal font-semibold text-white disabled:opacity-50"
            >
              {online ? "Sync now" : "Waiting for signal…"}
            </button>
          </section>
        )}
      </main>

      {/* Tab bar */}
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
