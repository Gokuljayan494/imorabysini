"use client";

import { useState, type FormEvent } from "react";

export default function SignIn({ admin = false, checkout = false }: { admin?: boolean; checkout?: boolean }) {
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/session", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fields.get("email"), password: fields.get("password"), mode: admin ? "admin" : register ? "register" : "login" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      window.location.assign(admin ? "/admin" : checkout ? "/checkout" : "/account");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="purchase-form" onSubmit={submit}>
      <h2>{admin ? "Admin sign-in" : register ? "Create an account" : "Sign in"}</h2>
      <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      <label>Password<input name="password" type="password" autoComplete={register ? "new-password" : "current-password"} minLength={register ? 12 : undefined} maxLength={128} required /></label>
      {error && <p role="alert">{error}</p>}
      <button className="btn btn--dark" disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Sign in"}</button>
      {!admin && <button type="button" className="btn" onClick={() => { setRegister(!register); setError(""); }}>{register ? "I already have an account" : "Create an account"}</button>}
    </form>
  );
}
