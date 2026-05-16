import Link from "next/link";
import { Icon } from "./Icons";
import BrandWordmark from "./BrandWordmark";

const TOOL_LINKS = [
  { href: "/app/compress", label: "Compress" },
  { href: "/app/merge", label: "Merge" },
  { href: "/app/split", label: "Split" },
  { href: "/app/rotate", label: "Rotate" },
  { href: "/app/protect", label: "Protect" },
];

export default function AppNav({ user }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_oklab,var(--background)_80%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/app/dashboard"
          className="flex items-center gap-2.5 text-[15px] tracking-tight"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--brand)] text-[var(--brand-foreground)]">
            {Icon.shield("h-4 w-4")}
          </span>
          <BrandWordmark />
          <span className="ml-0.5 rounded-full border border-[var(--border-strong)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--muted)]">
            App
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {TOOL_LINKS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="rounded-md px-3 py-1.5 text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              {t.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-[var(--border-strong)] px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] sm:inline-block">
            {user?.plan || "free"}
          </span>
          <span className="hidden text-xs text-[var(--muted)] sm:inline-block">
            {user?.email}
          </span>
          <form action="/api/auth/signout" method="POST">
            <button
              type="submit"
              className="btn-ghost inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
