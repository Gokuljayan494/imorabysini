import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies, headers } from "next/headers";
import { Schema, model, models } from "mongoose";

const deriveKey = promisify(scrypt);
const cookieName = "anora_session";
const duration = 60 * 60 * 24 * 7;
export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const Customer = models.Customer || model("Customer", new Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
}));

const attemptSchema = new Schema({
  _id: String,
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, expires: 0 },
});
const SignInAttempt = models.SignInAttempt || model("SignInAttempt", attemptSchema);

export async function allowSignIn(email: string, admin: boolean) {
  const windowMs = 15 * 60 * 1000;
  const windowStart = Math.floor(Date.now() / windowMs) * windowMs;
  const key = createHmac("sha256", process.env.SESSION_SECRET!)
    .update(`${admin ? "admin" : "customer"}:${email}:${windowStart}`).digest("hex");
  const attempt = await SignInAttempt.findOneAndUpdate({ _id: key }, {
    $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(windowStart + windowMs) },
  }, { upsert: true, new: true });
  return attempt.count <= 12;
}

export function acceptsBrowserRequest(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (req.headers.get("sec-fetch-site") === "cross-site") return false;
  if (!origin) return true;
  try {
    return new URL(origin).host === (host ?? new URL(req.url).host);
  } catch {
    return false;
  }
}

export function matches(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  const key = await deriveKey(password, salt, 64) as Buffer;
  return `${salt}:${key.toString("hex")}`;
}

type Session = { role: "customer"; id: string; email: string } | { role: "admin" };

export function sessionConfigured() {
  return (process.env.SESSION_SECRET?.length ?? 0) >= 32;
}

function sign(payload: string) {
  return createHmac("sha256", process.env.SESSION_SECRET!).update(payload).digest("base64url");
}

export async function saveSession(session: Session) {
  const payload = Buffer.from(JSON.stringify({ session, expires: Date.now() + duration * 1000 })).toString("base64url");
  (await cookies()).set(cookieName, `${payload}.${sign(payload)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: duration,
  });
}

export async function readSession(): Promise<Session | null> {
  const value = (await cookies()).get(cookieName)?.value;
  if (!value || !sessionConfigured()) return null;
  const [payload, signature] = value.split(".");
  if (!signature || !matches(sign(payload), signature)) return null;
  try {
    const { session, expires } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return expires > Date.now() ? session : null;
  } catch {
    return null;
  }
}

export async function clearSession() {
  (await cookies()).delete(cookieName);
}

export async function localAdminEnabled() {
  if (process.env.NODE_ENV !== "development" || process.env.LOCAL_ADMIN_ACCESS !== "1") return false;
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "";
  const origin = requestHeaders.get("origin");
  return /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host) &&
    requestHeaders.get("sec-fetch-site") !== "cross-site" &&
    (!origin || origin === `http://${host}` || origin === `https://${host}`);
}

export async function hasAdminAccess() {
  return (await readSession())?.role === "admin" || await localAdminEnabled();
}
