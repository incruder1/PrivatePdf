"use client";

import { useState } from "react";
import { Icon } from "./Icons";
import { BRAND } from "../lib/brand";

const USE_CASES = [
  { value: "", label: "Choose a use case (optional)" },
  { value: "compress", label: "Compress PDFs" },
  { value: "merge", label: "Merge PDFs" },
  { value: "split", label: "Split / extract pages" },
  { value: "convert", label: "Convert to / from PDF" },
  { value: "sign", label: "Sign PDFs" },
  { value: "other", label: "Something else" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function WaitlistForm({ source = "landing" }) {
  const [email, setEmail] = useState("");
  const [useCase, setUseCase] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [message, setMessage] = useState(null);

  const disabled =
    status === "submitting" || !email.trim() || !EMAIL_RE.test(email.trim());

  async function onSubmit(e) {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setStatus("error");
      setMessage("That email doesn't look right.");
      return;
    }
    setStatus("submitting");
    setMessage(null);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          useCase: useCase || undefined,
          source,
          company,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data?.error || "Could not save your email.");
      }
      setStatus("success");
      setMessage(
        `You're on the list. We'll email you when ${BRAND.name} is ready at ${BRAND.domain}.`
      );
    } catch (err) {
      setStatus("error");
      setMessage(err.message || "Something went wrong. Try again?");
    }
  }

  if (status === "success") {
    return (
      <div className="card mx-auto max-w-2xl p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="mt-0.5 flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--brand)_22%,transparent)] text-[var(--brand)]">
            {Icon.check("h-5 w-5")}
          </span>
          <div>
            <div className="text-base font-semibold">You&apos;re on the list</div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              {message}
            </p>
            <p className="mt-5 text-xs leading-relaxed text-[var(--muted-2)]">
              Add{" "}
              <span className="font-mono text-[var(--muted)]">
                {BRAND.contactEmail}
              </span>{" "}
              to your contacts so the launch email doesn&apos;t land in spam.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="card relative mx-auto max-w-2xl border-[var(--border-strong)] p-6 sm:p-8"
      noValidate
    >
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          <div className="flex min-w-0 flex-col gap-2">
            <label
              htmlFor="waitlist-email"
              className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-2)]"
            >
              Email
            </label>
            <input
              id="waitlist-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === "error") {
                  setStatus("idle");
                  setMessage(null);
                }
              }}
              className="h-12 w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-4 text-sm outline-none placeholder:text-[var(--muted-2)] focus:border-[var(--brand)] focus:ring-2 focus:ring-[color-mix(in_oklab,var(--brand)_30%,transparent)]"
            />
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <label
              htmlFor="waitlist-usecase"
              className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-2)]"
            >
              Main use
            </label>
            <select
              id="waitlist-usecase"
              value={useCase}
              onChange={(e) => setUseCase(e.target.value)}
              className="h-12 w-full min-w-0 cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-4 text-sm outline-none focus:border-[var(--brand)] focus:ring-2 focus:ring-[color-mix(in_oklab,var(--brand)_30%,transparent)]"
            >
              {USE_CASES.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Honeypot — hidden from real users */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[9999px] top-0 h-px w-px overflow-hidden opacity-0"
        >
          <label htmlFor="waitlist-company">Company</label>
          <input
            id="waitlist-company"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p className="order-2 text-xs text-[var(--muted-2)] sm:order-1 sm:max-w-[14rem] sm:leading-relaxed">
            No spam — one launch email. Unsubscribe in one click.
          </p>
          <button
            type="submit"
            disabled={disabled}
            className="btn-brand order-1 inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl px-8 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 sm:order-2 sm:w-auto sm:min-w-[11.5rem]"
          >
            {status === "submitting" ? (
              <>
                <span className="inline-flex h-4 w-4 animate-spin">
                  {Icon.loader("h-4 w-4")}
                </span>
                Joining…
              </>
            ) : (
              <>
                Join waitlist
                {Icon.arrow("h-4 w-4")}
              </>
            )}
          </button>
        </div>
      </div>

      {status === "error" && (
        <div className="mt-6 rounded-xl border border-[color-mix(in_oklab,var(--danger)_40%,transparent)] bg-[color-mix(in_oklab,var(--danger)_10%,transparent)] px-4 py-3 text-sm text-[var(--danger)]">
          {message}
        </div>
      )}
    </form>
  );
}
