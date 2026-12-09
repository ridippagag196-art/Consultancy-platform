"use client";

import Link from "next/link";
import { useState } from "react";
import { LayerMap } from "@/components/maps";
import { DELIVERABLE_FILES, LAYERS, type LayerId } from "@/lib/data";

export function DeliverablesView() {
  const [visible, setVisible] = useState<Record<LayerId, boolean>>({
    boundary: true,
    contours: true,
    points: true,
    ert: true,
    parcels: false,
  });

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
      <Link href="/projects" className="text-sm font-semibold">
        ← Project
      </Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold text-navy">Sample deliverables</h1>
        <span className="rounded-full bg-teal-50 px-4 py-2 text-sm font-semibold text-teal">QC passed · v2</span>
      </div>
      <p className="mt-2 max-w-2xl text-muted">
        An example of what you receive at the end of a survey: map layers to explore and files in PDF, DWG, KMZ, SHP and CSV. Your own
        files appear with your project once it is delivered.
      </p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_280px]">
        <div className="relative z-0 h-[460px] overflow-hidden rounded-xl border border-line">
          <LayerMap visible={visible} />
        </div>
        <section aria-labelledby="layers" className="rounded-xl border border-line bg-white p-5">
          <h2 id="layers" className="font-display text-lg font-bold text-navy">
            Map layers
          </h2>
          <ul className="mt-3 flex flex-col gap-1">
            {LAYERS.map((l) => {
              const on = visible[l.id];
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setVisible({ ...visible, [l.id]: !on })}
                    className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left text-sm hover:bg-paper"
                  >
                    <span
                      aria-hidden="true"
                      className="size-4 flex-none rounded border-2"
                      style={{ borderColor: l.color, background: on ? l.color : "transparent" }}
                    />
                    <span className="flex-1 font-medium">{l.name}</span>
                    <span className={`text-xs font-semibold ${on ? "text-teal" : "text-muted"}`}>{on ? "On" : "Off"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs text-muted">Datum WGS84 · UTM zone 44N. Click a layer to show or hide it.</p>
        </section>
      </div>

      <section aria-labelledby="files" className="mt-6 rounded-xl border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <h2 id="files" className="font-display text-lg font-bold text-navy">
            Files
          </h2>
          <button type="button" className="rounded-lg bg-teal px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
            Download all (.zip)
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-paper text-xs text-muted">
              <tr>
                {["File", "Format", "Version", "Updated", "Action"].map((h) => (
                  <th key={h} scope="col" className="px-5 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DELIVERABLE_FILES.map((f) => (
                <tr key={f.name} className="border-t border-line">
                  <th scope="row" className="px-5 py-3 font-medium">
                    {f.name}
                  </th>
                  <td className="px-5 py-3">
                    <span className="rounded bg-navy px-2 py-0.5 font-mono text-xs text-gold">{f.format}</span>
                  </td>
                  <td className="px-5 py-3">{f.version}</td>
                  <td className="px-5 py-3 text-muted">{f.updated}</td>
                  <td className="px-5 py-3">
                    <button type="button" className="font-semibold text-teal hover:underline" aria-label={`Download ${f.name} (${f.format})`}>
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
