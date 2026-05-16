import { Icon } from "./Icons";
import BrandWordmark from "./BrandWordmark";

export default function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_oklab,var(--background)_72%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <a
          href="#top"
          className="flex items-center gap-2.5 text-[15px] tracking-tight"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--brand)] text-[var(--brand-foreground)]">
            {Icon.shield("h-4 w-4")}
          </span>
          <BrandWordmark />
          <span className="ml-0.5 rounded-full border border-[var(--border-strong)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--muted)]">
            Beta soon
          </span>
        </a>

        <div className="flex items-center gap-2">
          <a
            href="/pricing"
            className="hidden rounded-md px-3 py-1.5 text-sm text-[var(--muted)] hover:text-[var(--foreground)] sm:inline-block"
          >
            Pricing
          </a>
          <a
            href="/signin"
            className="hidden rounded-md px-3 py-1.5 text-sm text-[var(--muted)] hover:text-[var(--foreground)] sm:inline-block"
          >
            Sign in
          </a>
          <a
            href="/app/dashboard"
            className="btn-brand inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold"
          >
            Open app
            {Icon.arrow("h-3.5 w-3.5")}
          </a>
        </div>
      </div>
    </header>
  );
}
