"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PinMap } from "@/components/maps";
import {
  CONTACT,
  DELIVERABLE_FORMATS,
  GST_RATE,
  MAP_CENTER,
  RATES_ARE_PLACEHOLDERS,
  SERVICES,
  UNIT_LABEL,
  inr,
  quote,
  unitsFor,
  type Unit,
} from "@/lib/data";

const field = "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-ink focus:border-teal focus:outline-none";
const label = "flex flex-col gap-1.5 text-sm font-medium text-ink";

export function QuoteForm() {
  const params = useSearchParams();
  const initial = SERVICES.find((s) => s.id === params.get("service")) ?? SERVICES[1];

  const [serviceId, setServiceId] = useState(initial.id);
  const service = SERVICES.find((s) => s.id === serviceId)!;
  const [unit, setUnit] = useState<Unit>(initial.unit);
  const [qty, setQty] = useState("12");
  const [pin, setPin] = useState<[number, number]>(MAP_CENTER);
  const [formats, setFormats] = useState<string[]>(["PDF", "DWG", "KMZ"]);
  const [status, setStatus] = useState<"idle" | "sending" | { id: string; trackUrl: string } | { error: string }>("idle");

  const units = unitsFor(service);
  const q = quote(service, Number(qty), unit);

  function pickService(id: string) {
    const s = SERVICES.find((x) => x.id === id)!;
    setServiceId(id);
    if (!unitsFor(s).includes(unit)) setUnit(s.unit);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setStatus("sending");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...data,
          serviceId: service.id,
          quantity: Number(qty),
          unit,
          formats,
          lat: pin[0],
          lng: pin[1],
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error);
      setStatus(body);
    } catch (err) {
      setStatus({ error: err instanceof Error && err.message ? err.message : "Couldn't send. Please call us instead." });
    }
  }

  if (typeof status === "object" && "id" in status) {
    const link = typeof window === "undefined" ? status.trackUrl : new URL(status.trackUrl, window.location.href).href;
    return (
      <div className="mt-8 max-w-xl rounded-xl border border-line bg-white p-8">
        <p className="font-mono text-xs font-semibold text-gold-ink">ENQUIRY {status.id}</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-navy">Thank you, we&apos;ve got your enquiry.</h2>
        <p className="mt-3 text-muted">
          We&apos;ll confirm the final quote after a site check, usually within [x] working days.
        </p>
        <p className="mt-4 text-sm font-semibold text-navy">Your private tracking link. Save it to follow progress:</p>
        <p className="mt-1 break-all rounded-lg bg-paper p-3 font-mono text-xs">{link}</p>
        <p className="mt-2 text-sm text-muted">
          You can also find your project any time from <Link href="/projects">My projects</Link> with your reference{" "}
          <strong>{status.id}</strong> and phone number.
        </p>
        <Link href={status.trackUrl} className="mt-6 inline-block rounded-lg bg-teal px-5 py-3 font-semibold text-white hover:bg-teal-700">
          Track my project
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-8">
        {/* 1. Service */}
        <fieldset className="rounded-xl border border-line bg-white p-6">
          <legend className="px-1 font-display text-lg font-bold text-navy">1. Which survey?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {SERVICES.map((s) => {
              const on = s.id === serviceId;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pickService(s.id)}
                  className={`min-h-11 rounded-lg border-[1.5px] px-4 py-2.5 text-sm ${
                    on ? "border-teal bg-teal-50 font-semibold text-teal" : "border-line bg-white text-ink hover:border-teal"
                  }`}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 2. Site */}
        <fieldset className="rounded-xl border border-line bg-white p-6">
          <legend className="px-1 font-display text-lg font-bold text-navy">2. Where is the site?</legend>
          <p className="mt-1 text-sm text-muted">Click the map to drop the pin on your site.</p>
          <div className="relative z-0 mt-3 h-72 overflow-hidden rounded-lg border border-line">
            <PinMap pin={pin} onPick={(lat, lng) => setPin([lat, lng])} />
          </div>
          <p className="mt-2 font-mono text-xs text-muted">
            {pin[0].toFixed(4)}° N, {pin[1].toFixed(4)}° E
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className={label}>
              Village / locality
              <input name="village" required className={field} placeholder="e.g. Chintalapudi" />
            </label>
            <label className={label}>
              Mandal / district
              <input name="mandal" required className={field} placeholder="e.g. Eluru" />
            </label>
            <label className={label}>
              Survey no. (optional)
              <input name="surveyNo" className={field} placeholder="e.g. 124/2" />
            </label>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className={label}>
              {unit === "km" ? "Length" : "Area"}
              <input
                name="quantity"
                type="number"
                min="0"
                step="any"
                required
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className={field}
              />
            </label>
            <label className={label}>
              Unit
              <select value={unit} onChange={(e) => setUnit(e.target.value as Unit)} className={field}>
                {units.map((u) => (
                  <option key={u} value={u}>
                    {u === "km" ? "Km (linear)" : u[0].toUpperCase() + u.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            <label className={label}>
              Needed by
              <input name="neededBy" type="date" className={field} />
            </label>
          </div>
          <div className="mt-5">
            <p className="text-sm font-medium text-ink">Deliverables</p>
            <div className="mt-2 flex flex-wrap gap-4">
              {DELIVERABLE_FORMATS.map((f) => (
                <label key={f.id} className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-4 accent-teal"
                    checked={formats.includes(f.id)}
                    onChange={(e) => setFormats(e.target.checked ? [...formats, f.id] : formats.filter((x) => x !== f.id))}
                  />
                  {f.label}
                </label>
              ))}
            </div>
          </div>
        </fieldset>

        {/* 3. Contact */}
        <fieldset className="rounded-xl border border-line bg-white p-6">
          <legend className="px-1 font-display text-lg font-bold text-navy">3. Your details</legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            <label className={label}>
              Name
              <input name="name" required autoComplete="name" className={field} />
            </label>
            <label className={label}>
              Phone
              <input name="phone" type="tel" required autoComplete="tel" className={field} />
            </label>
            <label className={label}>
              Email
              <input name="email" type="email" autoComplete="email" className={field} />
            </label>
            <label className={label}>
              Client type
              <select name="clientType" className={field} defaultValue="Landowner">
                <option>Govt / PSU</option>
                <option>Developer</option>
                <option>Landowner</option>
                <option>EPC contractor</option>
              </select>
            </label>
          </div>
          <label className={`${label} mt-4`}>
            Notes
            <textarea name="notes" rows={3} className={field} placeholder="Purpose, access, documents you have (FMB, 1B, Adangal)…" />
          </label>
        </fieldset>
      </div>

      {/* Live quote */}
      <aside className="sticky top-4 rounded-xl bg-navy p-6 text-white" aria-live="polite">
        <p className="font-mono text-xs tracking-[0.16em] text-gold">INDICATIVE QUOTE</p>
        <p className="mt-2 font-display text-xl font-bold">{service.name}</p>
        <dl className="mt-5 flex flex-col gap-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-mist">{unit === "km" ? "Length" : "Area"}</dt>
            <dd>
              {qty || 0} {unit}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mist">Rate</dt>
            <dd>
              {inr(q.rate)} / {UNIT_LABEL[unit]}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mist">Field work</dt>
            <dd>{inr(q.fieldwork)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mist">Mobilisation</dt>
            <dd>{inr(q.mobilisation)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mist">GST {Math.round(GST_RATE * 100)}%</dt>
            <dd>{inr(q.gst)}</dd>
          </div>
        </dl>
        <div className="mt-5 border-t border-white/20 pt-4">
          <p className="text-sm text-mist">Estimate</p>
          <p className="font-display text-3xl font-extrabold text-gold">{inr(q.total)}</p>
        </div>
        {RATES_ARE_PLACEHOLDERS && (
          <p className="mt-3 rounded-md bg-white/10 px-3 py-2 text-xs text-mist">[RATES TO BE CONFIRMED] Demo rates shown.</p>
        )}
        <p className="mt-4 text-xs text-mist">
          Final quote is confirmed after a site check. Field visit typically within [x] working days.
        </p>
        <button
          type="submit"
          disabled={status === "sending"}
          className="mt-5 w-full rounded-lg bg-gold px-5 py-3 font-semibold text-navy hover:bg-[#e6c36a] disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Submit enquiry"}
        </button>
        {typeof status === "object" && "error" in status && (
          <p role="alert" className="mt-2 text-sm text-[#FCA5A5]">
            {status.error}
          </p>
        )}
        <p className="mt-3 text-center text-sm text-mist">or call {CONTACT.phone}</p>
      </aside>
    </form>
  );
}
