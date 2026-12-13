import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Signed tokens: base64url(JSON payload) + "." + HMAC-SHA256. Each token names
// its `kind`, so a login link can never be used as a session and vice versa.

type Kind = "login" | "customer" | "admin" | "optout";
type Payload = { kind: Kind; exp: number } & Record<string, unknown>;

const CUSTOMER_COOKIE = "ejs_account";
const ADMIN_COOKIE = "ejs_admin";
const CUSTOMER_DAYS = 30;
const ADMIN_HOURS = 12;
export const LOGIN_LINK_MINUTES = 20;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    throw new Error("SESSION_SECRET must be set to at least 32 characters.");
  }
  return s;
}

function mac(body: string) {
  return createHmac("sha256", secret()).update(body).digest();
}

function safeEqual(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

export function signToken(payload: Payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${mac(body).toString("base64url")}`;
}

export function verifyToken<T extends Payload>(token: string | undefined, kind: Kind): T | null {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  try {
    if (!safeEqual(Buffer.from(signature, "base64url"), mac(body))) return null;
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as T;
    if (payload.kind !== kind || typeof payload.exp !== "number" || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function randomNonce() {
  return randomBytes(16).toString("hex");
}

function cookieOptions(path: string, maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path,
    maxAge: maxAgeSeconds,
  };
}

/* ---------- Customers ---------- */

export type CustomerSession = Payload & { kind: "customer"; cids: string[] };

export async function startCustomerSession(customerIds: string[]) {
  const maxAge = CUSTOMER_DAYS * 24 * 60 * 60;
  const token = signToken({ kind: "customer", cids: customerIds, exp: Date.now() + maxAge * 1000 });
  (await cookies()).set(CUSTOMER_COOKIE, token, cookieOptions("/account", maxAge));
}

export async function getCustomerSession() {
  return verifyToken<CustomerSession>((await cookies()).get(CUSTOMER_COOKIE)?.value, "customer");
}

/** Call at the top of every customer page and action. */
export async function requireCustomer() {
  const session = await getCustomerSession();
  if (!session || !Array.isArray(session.cids) || session.cids.length === 0) {
    redirect("/account/login");
  }
  return session;
}

export async function endCustomerSession() {
  (await cookies()).delete({ name: CUSTOMER_COOKIE, path: "/account" });
}

/* ---------- Admin ---------- */

export function adminPasswordMatches(attempt: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length < 12) {
    throw new Error("ADMIN_PASSWORD must be set to at least 12 characters.");
  }
  // Hash both sides so the comparison is constant-time regardless of length.
  const a = createHash("sha256").update(attempt).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function startAdminSession() {
  const maxAge = ADMIN_HOURS * 60 * 60;
  const token = signToken({ kind: "admin", exp: Date.now() + maxAge * 1000 });
  (await cookies()).set(ADMIN_COOKIE, token, cookieOptions("/admin", maxAge));
}

export async function isAdmin() {
  return !!verifyToken((await cookies()).get(ADMIN_COOKIE)?.value, "admin");
}

/** Call at the top of every admin page and action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function endAdminSession() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
}
