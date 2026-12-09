import { NextResponse } from "next/server";

/**
 * Enquiry intake. For now enquiries are kept in memory (lost on restart).
 * Next step: insert into Postgres – see db/schema.sql (table `enquiries`).
 */
type Enquiry = Record<string, unknown> & { id: string; receivedAt: string };
const store: Enquiry[] = [];

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.name !== "string" || typeof body.phone !== "string" || !body.service) {
    return NextResponse.json({ error: "name, phone and service are required" }, { status: 400 });
  }
  const id = `ENQ-${String(store.length + 1).padStart(4, "0")}`;
  store.push({ ...body, id, receivedAt: new Date().toISOString() });
  return NextResponse.json({ id }, { status: 201 });
}
// No GET: enquiries hold client contact details. Add one only behind admin auth.
