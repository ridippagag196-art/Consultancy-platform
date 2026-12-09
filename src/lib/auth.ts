import "server-only";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { sql } from "./db";

const COOKIE = "raiosh_session";
const DAYS = { admin: 7, field: 30 } as const;

export type Session = { role: "admin" } | { role: "field"; crewId: string };

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export function sameSecret(a: string, b: string) {
  const x = Buffer.from(sha256(a));
  const y = Buffer.from(sha256(b));
  return timingSafeEqual(x, y);
}

/* ---- crew PINs (scrypt, salted) ---- */
export function hashPin(pin: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(pin, salt, 32).toString("hex")}`;
}
export function checkPin(pin: string, stored: string | null) {
  if (!stored) return false;
  const [salt, hash] = stored.split(":");
  const got = scryptSync(pin, salt, 32);
  const want = Buffer.from(hash, "hex");
  return got.length === want.length && timingSafeEqual(got, want);
}

/* ---- brute-force guard: max 8 failures per 15 minutes per key ---- */
async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
}
export async function tooManyFailures(scope: string) {
  const key = `${scope}:${await clientIp()}`;
  const [{ n }] = await sql<{ n: number }>(
    "select count(*)::int as n from login_failures where key = $1 and at > now() - interval '15 minutes'",
    [key],
  );
  return n >= 8;
}
export async function recordFailure(scope: string) {
  await sql("insert into login_failures (key) values ($1)", [`${scope}:${await clientIp()}`]);
}

/* ---- sessions ---- */
export async function startSession(s: Session) {
  const token = randomBytes(32).toString("base64url");
  const days = DAYS[s.role];
  await sql("insert into sessions (token_hash, role, crew_id, expires_at) values ($1, $2, $3, now() + $4::interval)", [
    sha256(token),
    s.role,
    s.role === "field" ? s.crewId : null,
    `${days} days`,
  ]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: days * 86400,
  });
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const rows = await sql<{ role: "admin" | "field"; crew_id: string | null }>(
    "select role, crew_id from sessions where token_hash = $1 and expires_at > now()",
    [sha256(token)],
  );
  const r = rows[0];
  if (!r) return null;
  return r.role === "admin" ? { role: "admin" } : r.crew_id ? { role: "field", crewId: r.crew_id } : null;
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await sql("delete from sessions where token_hash = $1", [sha256(token)]);
  jar.delete(COOKIE);
}

export async function requireAdmin() {
  const s = await getSession();
  if (s?.role !== "admin") throw new Error("Not signed in");
}

export async function requireCrew() {
  const s = await getSession();
  if (s?.role !== "field") throw new Error("Not signed in");
  return s.crewId;
}

export const newTrackToken = () => randomBytes(18).toString("base64url");
