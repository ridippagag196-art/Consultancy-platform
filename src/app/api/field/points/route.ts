import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { sql, tx } from "@/lib/db";

type InPoint = { deviceId: string; code: string; e: string; n: string; rl: string; remark?: string; capturedAt: string };

/**
 * Field sync. The phone sends points it captured offline; each carries a
 * device-made id, so resending after a dropped connection never duplicates.
 * Responds with the ids now stored, which the phone then marks as synced.
 */
export async function POST(req: Request) {
  const session = await getSession();
  if (session?.role !== "field") return NextResponse.json({ error: "Signed out. Sign in again to sync." }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { jobId?: number; points?: InPoint[] } | null;
  const jobId = Number(body?.jobId);
  const points = Array.isArray(body?.points) ? body.points.slice(0, 2000) : [];
  const [job] = await sql<{ id: number }>("select id from jobs where id = $1 and crew_id = $2", [jobId, session.crewId]);
  if (!job) return NextResponse.json({ error: "This job is no longer assigned to your crew." }, { status: 403 });

  const valid = points.filter(
    (p) =>
      typeof p.deviceId === "string" &&
      p.deviceId.length <= 64 &&
      [p.e, p.n, p.rl].every((v) => v !== "" && Number.isFinite(Number(v))) &&
      !Number.isNaN(Date.parse(p.capturedAt)),
  );

  const added = await tx(async (q) => {
    let n = 0;
    for (const p of valid) {
      const r = await q(
        `insert into survey_points (job_id, crew_id, device_id, point_code, easting, northing, rl, remark, captured_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9) on conflict (device_id) do nothing returning id`,
        [jobId, session.crewId, p.deviceId, String(p.code).slice(0, 20), p.e, p.n, p.rl, String(p.remark ?? "").slice(0, 200), p.capturedAt],
      );
      n += r.length;
    }
    if (n > 0) {
      await q("insert into activity (job_id, actor, message) values ($1, 'field', $2)", [
        jobId,
        `${n} survey point${n === 1 ? "" : "s"} synced from site by ${session.crewId}.`,
      ]);
      await q("update jobs set stage = 'Field survey', updated_at = now() where id = $1 and stage = 'Quote approved'", [jobId]);
    }
    return n;
  });

  return NextResponse.json({ synced: valid.map((p) => p.deviceId), added });
}
