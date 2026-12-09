import { connection } from "next/server";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";
import { databaseUrl } from "@/lib/db";
import { ist, listCrews, listInvoices, listJobs } from "@/lib/jobs";
import { AdminPanel, type AdminJob } from "./admin-panel";
import { AdminLogin } from "./login";
import { NoDatabase } from "@/components/no-database";

export const metadata = { title: "Admin · RAiOSH", robots: { index: false } };

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="p-8 text-muted">Loading…</p>}>
      <AdminGate />
    </Suspense>
  );
}

async function AdminGate() {
  await connection();
  if (!databaseUrl()) return <NoDatabase />;
  const session = await getSession();
  if (session?.role !== "admin") return <AdminLogin />;

  const [jobs, crews, invoices] = await Promise.all([listJobs(), listCrews(), listInvoices()]);
  const rows: AdminJob[] = jobs.map((j) => ({
    id: j.id,
    ref: j.ref,
    client: j.client_name,
    phone: j.phone,
    clientType: j.client_type,
    service: j.service_name,
    site: `${Number(j.quantity)} ${j.unit} · ${[j.village, j.mandal].filter(Boolean).join(", ")}`,
    stage: j.stage,
    crew: j.crew_id,
    estimate: Number(j.estimate_inr),
    received: ist(j.created_at, false),
  }));
  return (
    <AdminPanel
      jobs={rows}
      crews={crews}
      invoices={invoices.map((i) => ({ ...i, amount: Number(i.amount_inr) }))}
    />
  );
}

