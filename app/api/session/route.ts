import { NextResponse } from "next/server";
import { Customer, acceptsBrowserRequest, allowSignIn, clearSession, emailPattern, hashPassword, matches, readSession, saveSession, sessionConfigured } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";

export async function GET() {
  return NextResponse.json({ session: await readSession() });
}

export async function POST(req: Request) {
  if (!acceptsBrowserRequest(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  if (!sessionConfigured()) return NextResponse.json({ error: "Sign-in is unavailable." }, { status: 503 });
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!emailPattern.test(email) || email.length > 254 || !password || password.length > 128) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }
  const invalid = () => NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  try {
    await connectToDatabase();
    const admin = body.mode === "admin";
    if (!await allowSignIn(email, admin)) {
      return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
    }
    if (admin) {
      const secret = process.env.ADMIN_PASSWORD;
      if (!secret || secret.length < 16 || email !== process.env.ADMIN_EMAIL?.toLowerCase() || !matches(secret, password)) return invalid();
      await saveSession({ role: "admin" });
      return NextResponse.json({ ok: true });
    }
    if (body.mode === "register") {
      if (password.length < 12) return NextResponse.json({ error: "Use at least 12 characters." }, { status: 400 });
      await Customer.init();
      const customer = await Customer.create({ email, passwordHash: await hashPassword(password) });
      await saveSession({ role: "customer", id: String(customer._id), email });
    } else {
      const customer = await Customer.findOne({ email });
      const candidate = await hashPassword(password, customer?.passwordHash.split(":")[0] ?? "anora-invalid-login");
      if (!customer || !matches(candidate, customer.passwordHash)) return invalid();
      await saveSession({ role: "customer", id: String(customer._id), email });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return NextResponse.json({ error: "Unable to create an account with that email." }, { status: 409 });
    return NextResponse.json({ error: "Sign-in is unavailable." }, { status: 503 });
  }
}

export async function DELETE(req: Request) {
  if (!acceptsBrowserRequest(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  await clearSession();
  return NextResponse.json({ ok: true });
}
