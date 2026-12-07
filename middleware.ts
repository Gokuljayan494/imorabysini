import { NextRequest, NextResponse } from "next/server";

const cookieName = "anora_preview";
const unlockPath = "/preview-access";

function maintenancePage(invalid = false) {
  return new NextResponse(`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Imora by Sini · Coming soon</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px;
    background: #f7f1ed; color: #342722; font: 16px system-ui, sans-serif; }
  main { width: min(100%, 450px); padding: clamp(24px, 7vw, 48px); background: #fffaf7;
    border: 1px solid #e6d6cd; border-radius: 16px; }
  h1 { font: 2.4rem Georgia, serif; margin: 0; }
  form { display: grid; gap: 10px; margin-top: 28px; }
  input, button { width: 100%; padding: 12px; font: inherit; border-radius: 6px; }
  input { border: 1px solid #a88e81; }
  button { border: 0; background: #59382d; color: white; cursor: pointer; }
  [role=alert] { color: #9b2727; margin: 0; }
</style>
<main>
  <p>Imora by Sini</p>
  <h1>We’re getting the store ready</h1>
  <p>The site will be up in a few days.</p>
  <form method="post" action="${unlockPath}">
    <label for="password">Tester password</label>
    <input id="password" name="password" type="password" required>
    ${invalid ? '<p role="alert">Incorrect password. Please try again.</p>' : ''}
    <button type="submit">Unlock preview</button>
  </form>
</main>
</html>`, {
    status: invalid ? 401 : 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function middleware(request: NextRequest) {
  const password = process.env.STORE_PREVIEW_PASSWORD ?? "12345";
  const { pathname } = request.nextUrl;
  if (!password || password === "off" || pathname === "/api/razorpay/webhook") {
    return NextResponse.next();
  }

  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`store-preview:${process.env.SESSION_SECRET ?? ""}:${password}`),
  );
  const token = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");

  if (pathname === unlockPath && request.method === "POST") {
    const form = await request.formData().catch(() => null);
    if (form?.get("password") !== password) return maintenancePage(true);
    const response = NextResponse.redirect(new URL("/", request.url), 303);
    response.headers.set("Cache-Control", "no-store");
    response.cookies.set(cookieName, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return response;
  }

  if (request.cookies.get(cookieName)?.value === token) return NextResponse.next();
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Store preview is locked." }, {
      status: 401,
      headers: { "Cache-Control": "no-store" },
    });
  }
  return maintenancePage();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
