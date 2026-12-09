import { connection } from "next/server";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";
import { databaseUrl, sql } from "@/lib/db";
import { NoDatabase } from "@/components/no-database";
import { FieldApp, type FieldJob } from "./field-app";
import { CrewLogin } from "./login";

export const metadata = { title: "RAiOSH Field", robots: { index: false } };

export default function FieldPage() {
  return (
    <div className="flex flex-1 justify-center bg-navy sm:py-8">
      <Suspense fallback={<p className="p-8 text-mist">Loading…</p>}>
        <FieldGate />
      </Suspense>
    </div>
  );
}

async function FieldGate() {
  await connection();
  if (!databaseUrl()) return <NoDatabase />;
  const session = await getSession();
  if (session?.role !== "field") {
    const crews = await sql<{ id: string }>("select id from crews where pin_hash is not null order by id");
    return <CrewLogin crews={crews.map((c) => c.id)} />;
  }
  const jobs = await sql<FieldJob>(
    `select j.id, j.ref, j.service_name as service, j.stage, j.lat, j.lng, j.survey_no as "surveyNo",
            concat_ws(', ', nullif(j.village, ''), nullif(j.mandal, '')) as site,
            (j.quantity::float8 || ' ' || j.unit) as size,
            (select count(*)::int from survey_points p where p.job_id = j.id) as "syncedPoints"
       from jobs j
      where j.crew_id = $1 and j.stage in ('Quote approved', 'Field survey')
      order by j.updated_at desc`,
    [session.crewId],
  );
  return <FieldApp crew={session.crewId} jobs={jobs} />;
}
