import Link from "next/link";
import { requireUser } from "../../../lib/auth/server.js";
import { jobsTodayForUser, recentJobs } from "../../../lib/db/index.js";
import { getPlan } from "../../../lib/billing/plans.js";
import { Icon } from "../../components/Icons";
import { isStripeConfigured } from "../../../lib/billing/stripe.js";

const TOOLS = [
  { href: "/app/compress", name: "Compress PDF", icon: "compress", blurb: "Shrink size 40–70%", ready: true },
  { href: "/app/merge", name: "Merge PDFs", icon: "merge", blurb: "Combine multiple files", ready: true },
  { href: "/app/split", name: "Split PDF", icon: "split", blurb: "Extract any pages", ready: true },
  { href: "/app/rotate", name: "Rotate pages", icon: "rotate", blurb: "Fix orientation", ready: true },
  { href: "/app/watermark", name: "Add watermark", icon: "stamp", blurb: "Text overlay", ready: true },
  { href: "/app/images-to-pdf", name: "Images → PDF", icon: "image", blurb: "JPG, PNG", ready: true },
  { href: "/app/protect", name: "Password protect", icon: "lock", blurb: "AES-256 encryption", ready: false },
  { href: "/app/unlock", name: "Unlock PDF", icon: "unlock", blurb: "Remove password", ready: false },
  { href: "/app/pdf-to-images", name: "PDF → Images", icon: "imageOut", blurb: "Export as JPG/PNG", ready: false },
];

export default async function Dashboard() {
  const user = await requireUser();
  const plan = getPlan(user.plan);
  const jobs = await recentJobs(user.id, 8);
  const jobsToday = await jobsTodayForUser(user.id);
  const dailyCap =
    plan.limits.jobsPerDay === Infinity ? null : plan.limits.jobsPerDay;

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <div className="text-xs uppercase tracking-widest text-[var(--muted-2)]">
          Workspace
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">
          Welcome back, <span className="text-[var(--brand)]">{user.email.split("@")[0]}</span>.
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Plan <span className="font-mono text-[var(--foreground)]">{plan.name}</span> · Files
          processed locally — DocZip can&apos;t see your bytes.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat
          label="Plan"
          value={plan.name}
          hint={plan.tagline}
          cta={{ href: "/pricing", label: plan.id === "free" ? "Upgrade" : "Change" }}
        />
        <Stat
          label="Today"
          value={dailyCap ? `${jobsToday} / ${dailyCap}` : `${jobsToday}`}
          hint={dailyCap ? "Files this rolling 24h" : "Unlimited daily files"}
        />
        <Stat
          label="Billing"
          value={
            user.stripe_customer_id
              ? "Active subscription"
              : isStripeConfigured()
                ? "No subscription"
                : "Test mode"
          }
          hint="Manage card, invoices, cancellation"
          cta={
            user.stripe_customer_id
              ? { href: "/api/billing/portal", label: "Manage", method: "POST" }
              : null
          }
        />
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted-2)]">
            Tools
          </h2>
          <Link href="/pricing" className="text-xs text-[var(--muted)] hover:text-[var(--foreground)]">
            See plan limits →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <Link
              key={t.href}
              href={t.ready ? t.href : "/app/dashboard"}
              className={`card card-hover flex items-start gap-4 p-5 ${
                t.ready ? "" : "opacity-60"
              }`}
            >
              <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-[color-mix(in_oklab,var(--brand)_14%,transparent)] text-[var(--brand)]">
                {Icon[t.icon]?.("h-5 w-5")}
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-base font-semibold tracking-tight">
                    {t.name}
                  </span>
                  {!t.ready ? (
                    <span className="rounded-full border border-[var(--border)] px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-[var(--muted-2)]">
                      Soon
                    </span>
                  ) : null}
                </div>
                <div className="mt-0.5 text-sm text-[var(--muted)]">{t.blurb}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--muted-2)]">
          Recent jobs
        </h2>
        {jobs.length === 0 ? (
          <div className="card p-6 text-sm text-[var(--muted)]">
            Nothing yet — pick a tool above to get started.
          </div>
        ) : (
          <ul className="card divide-y divide-[var(--border)]">
            {jobs.map((j) => (
              <li
                key={j.id}
                className="flex items-center justify-between px-5 py-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[var(--muted-2)]">
                    {new Date(j.created_at).toLocaleString()}
                  </span>
                  <span className="font-medium">{j.tool}</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-[var(--muted)]">
                  <span>{j.status}</span>
                  {j.bytes_in ? (
                    <span className="font-mono">
                      {(j.bytes_in / (1024 * 1024)).toFixed(1)} MB →{" "}
                      {((j.bytes_out || 0) / (1024 * 1024)).toFixed(1)} MB
                    </span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, hint, cta }) {
  return (
    <div className="card flex flex-col gap-2 p-5">
      <div className="text-xs uppercase tracking-wider text-[var(--muted-2)]">
        {label}
      </div>
      <div className="font-mono text-lg">{value}</div>
      {hint ? <div className="text-xs text-[var(--muted)]">{hint}</div> : null}
      {cta ? (
        cta.method === "POST" ? (
          <form action={cta.href} method="POST" className="mt-1">
            <button
              type="submit"
              className="btn-ghost inline-flex h-8 items-center rounded-full px-3 text-xs font-semibold"
            >
              {cta.label}
            </button>
          </form>
        ) : (
          <Link
            href={cta.href}
            className="btn-ghost mt-1 inline-flex h-8 w-fit items-center rounded-full px-3 text-xs font-semibold"
          >
            {cta.label}
          </Link>
        )
      ) : null}
    </div>
  );
}
