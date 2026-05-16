import Link from "next/link";

export default function ComingSoon({ title, blurb, eta }) {
  return (
    <div className="card flex flex-col items-start gap-4 p-8">
      <span className="rounded-full border border-[var(--border-strong)] px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-[var(--muted-2)]">
        Phase 2 · {eta}
      </span>
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="max-w-xl text-sm text-[var(--muted)]">{blurb}</p>
      <Link
        href="/app/dashboard"
        className="btn-ghost inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold"
      >
        Back to workspace
      </Link>
    </div>
  );
}
