"use client";

import { useState } from "react";
import { Icon } from "./Icons";

export default function PricingTable({ plans, signedIn }) {
  const [interval, setInterval] = useState("monthly");
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  async function startCheckout(planId) {
    setBusyId(planId);
    setError(null);
    try {
      if (!signedIn) {
        window.location.href = `/signin?next=${encodeURIComponent(`/pricing?plan=${planId}&interval=${interval}`)}`;
        return;
      }
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan: planId, interval }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || "Checkout unavailable.");
        setBusyId(null);
        return;
      }
      if (data.devMode) {
        // No Stripe configured — pretend success and bounce back so the
        // skeleton flow still feels real in dev.
        window.location.href = data.url || "/app/dashboard";
        return;
      }
      window.location.href = data.url;
    } catch (err) {
      setError(err.message || "Network error");
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--surface-2)] p-1 text-xs">
        {["monthly", "yearly"].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setInterval(v)}
            className={`rounded-full px-3 py-1.5 ${
              interval === v
                ? "bg-[var(--brand)] text-[var(--brand-foreground)]"
                : "text-[var(--muted)]"
            }`}
          >
            {v === "monthly" ? "Monthly" : "Yearly · save 16%"}
          </button>
        ))}
      </div>

      {error ? (
        <div className="rounded-md border border-[color-mix(in_oklab,var(--danger)_40%,transparent)] bg-[color-mix(in_oklab,var(--danger)_10%,transparent)] px-4 py-2 text-sm text-[var(--danger)]">
          {error}
        </div>
      ) : null}

      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
        {plans.map((p) => {
          const price =
            interval === "monthly" ? p.priceMonthly : p.priceYearly;
          const suffix = interval === "monthly" ? "/mo" : "/yr";
          const featured = p.id === "pro";
          return (
            <div
              key={p.id}
              className={`flex flex-col rounded-2xl border p-6 ${
                featured
                  ? "border-[color-mix(in_oklab,var(--brand)_55%,transparent)] bg-[color-mix(in_oklab,var(--brand)_5%,transparent)]"
                  : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="text-sm font-semibold tracking-tight">
                    {p.name}
                  </div>
                  <div className="text-xs text-[var(--muted)]">{p.tagline}</div>
                </div>
                {featured ? (
                  <span className="rounded-full bg-[var(--brand)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--brand-foreground)]">
                    Popular
                  </span>
                ) : null}
              </div>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-tight">
                  ${price}
                </span>
                <span className="text-sm text-[var(--muted)]">{suffix}</span>
              </div>
              <ul className="mt-6 flex flex-col gap-2 text-sm text-[var(--muted)]">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--brand)_18%,transparent)] text-[var(--brand)]">
                      {Icon.check("h-3 w-3")}
                    </span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => startCheckout(p.id)}
                disabled={busyId === p.id || (p.id === "free" && signedIn)}
                className={`mt-6 inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-semibold disabled:opacity-60 ${
                  featured ? "btn-brand" : "btn-ghost"
                }`}
              >
                {p.id === "free" && signedIn
                  ? "Current plan"
                  : busyId === p.id
                    ? "Loading…"
                    : p.cta}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
