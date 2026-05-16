"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

export default function SignInForm() {
  const params = useSearchParams();
  const initialErr = params.get("err");
  const next = params.get("next") || "";

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(
    initialErr === "invalid"
      ? "That sign-in link looks wrong."
      : initialErr === "expired"
        ? "That link has expired or already been used. Try again."
        : null
  );
  const [devLink, setDevLink] = useState(null);
  const [devMode, setDevMode] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setStatus("submitting");
    setError(null);
    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, next }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || "Something went wrong.");
        setStatus("idle");
        return;
      }
      setDevLink(data.devLink || null);
      setDevMode(!!data.devMode);
      setStatus("sent");
    } catch (err) {
      setError(err.message || "Network error");
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="text-sm font-semibold">Check your email</div>
        <p className="mt-2 text-sm text-[var(--muted)]">
          We sent a one-time sign-in link to{" "}
          <span className="text-[var(--foreground)]">{email}</span>. The link
          expires in 15 minutes.
        </p>
        {devMode && devLink ? (
          <div className="mt-4 rounded-lg border border-[color-mix(in_oklab,var(--brand)_30%,transparent)] bg-[color-mix(in_oklab,var(--brand)_6%,transparent)] p-3 text-xs">
            <div className="font-mono text-[var(--brand)]">DEV MODE</div>
            <p className="mt-1 text-[var(--muted)]">
              No mail transport configured — open the link below directly:
            </p>
            <a
              href={devLink}
              className="mt-2 block break-all font-mono text-[11px] text-[var(--brand)] underline"
            >
              {devLink}
            </a>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-3">
      <label htmlFor="email" className="text-sm text-[var(--muted)]">
        Email address
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        className="h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-2)] px-3 text-sm outline-none focus:border-[var(--brand)]"
      />
      {error ? (
        <div className="rounded-md border border-[color-mix(in_oklab,var(--danger)_40%,transparent)] bg-[color-mix(in_oklab,var(--danger)_10%,transparent)] px-3 py-2 text-xs text-[var(--danger)]">
          {error}
        </div>
      ) : null}
      <button
        type="submit"
        disabled={status === "submitting"}
        className="btn-brand inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-semibold disabled:opacity-60"
      >
        {status === "submitting" ? "Sending…" : "Send me a sign-in link"}
      </button>
    </form>
  );
}
