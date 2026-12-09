import { getSession } from "@/lib/auth";
import { jobByRef, pointsFor } from "@/lib/jobs";

/** Survey points for one job as CSV (office only). */
export async function GET(_req: Request, ctx: { params: Promise<{ ref: string }> }) {
  if ((await getSession())?.role !== "admin") return new Response("Not signed in", { status: 401 });
  const { ref } = await ctx.params;
  const job = await jobByRef(ref);
  if (!job) return new Response("Not found", { status: 404 });
  const points = await pointsFor(job.id);
  const cell = (v: unknown) => {
    const s = String(v ?? "");
    // Quote everything; neutralise leading characters spreadsheets treat as formulas.
    return `"${(/^[=+\-@]/.test(s) && Number.isNaN(Number(s)) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const rows = [
    ["Point", "Easting", "Northing", "RL", "Code", "Crew", "Captured (UTC)"],
    ...points.map((p) => [p.point_code, p.easting, p.northing, p.rl, p.remark, p.crew_id, new Date(p.captured_at).toISOString()]),
  ];
  return new Response(rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n", {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${job.ref}-points.csv"`,
      "cache-control": "no-store",
    },
  });
}
