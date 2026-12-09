import { NextResponse } from "next/server";
import { DELIVERABLE_FORMATS, SERVICES, quote, unitsFor, type Unit } from "@/lib/data";
import { tx } from "@/lib/db";
import { newTrackToken } from "@/lib/auth";

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const CLIENT_TYPES = ["Govt / PSU", "Developer", "Landowner", "EPC contractor"];

/** Enquiry intake: saves the enquiry as a job at stage "Enquiry" and returns its reference and tracking link. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return bad("Invalid request");

  const service = SERVICES.find((s) => s.id === b.serviceId);
  const name = str(b.name, 120);
  const phone = str(b.phone, 30);
  const quantity = Number(b.quantity);
  const unit = str(b.unit) as Unit;
  if (!service) return bad("Choose a service");
  if (!name) return bad("Enter your name");
  if (phone.replace(/\D/g, "").length < 10) return bad("Enter a valid phone number");
  if (!(quantity > 0 && quantity < 1_000_000)) return bad("Enter the area or length");
  if (!unitsFor(service).includes(unit)) return bad("Invalid unit");

  const lat = Number(b.lat);
  const lng = Number(b.lng);
  const formats = Array.isArray(b.formats)
    ? b.formats.filter((f): f is string => DELIVERABLE_FORMATS.some((d) => d.id === f))
    : [];
  const neededBy = /^\d{4}-\d{2}-\d{2}$/.test(str(b.neededBy)) ? str(b.neededBy) : null;
  const clientType = CLIENT_TYPES.includes(str(b.clientType)) ? str(b.clientType) : "";
  // The estimate is always recalculated here; the browser's number is never trusted.
  const estimate = Math.round(quote(service, quantity, unit).total);

  try {
    const job = await tx(async (q) => {
      const [row] = await q<{ id: number; track_token: string }>(
        `insert into jobs (track_token, service_id, service_name, client_name, phone, email, client_type,
           village, mandal, survey_no, lat, lng, quantity, unit, formats, needed_by, notes, estimate_inr)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
         returning id, track_token`,
        [
          newTrackToken(),
          service.id,
          service.name,
          name,
          phone,
          str(b.email, 120),
          clientType,
          str(b.village, 120),
          str(b.mandal, 120),
          str(b.surveyNo, 60),
          Number.isFinite(lat) ? lat : null,
          Number.isFinite(lng) ? lng : null,
          quantity,
          unit,
          formats,
          neededBy,
          str(b.notes, 2000),
        estimate,
        ],
      );
      const ref = `RAI-${String(row.id).padStart(4, "0")}`;
      await q("update jobs set ref = $1 where id = $2", [ref, row.id]);
      await q("insert into activity (job_id, actor, message) values ($1, 'client', $2)", [
        row.id,
        `Enquiry submitted for ${service.name.toLowerCase()}, ${quantity} ${unit}.`,
      ]);
      return { ref, token: row.track_token };
    });
    return NextResponse.json({ id: job.ref, trackUrl: `/track/${job.token}` }, { status: 201 });
  } catch (e) {
    console.error("enquiry insert failed", e);
    return NextResponse.json({ error: "Could not save your enquiry. Please call us instead." }, { status: 503 });
  }
}

function bad(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}
