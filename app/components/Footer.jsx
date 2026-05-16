import { Icon } from "./Icons";
import BrandWordmark from "./BrandWordmark";
import { BRAND } from "../lib/brand";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-[var(--border)]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <div className="flex items-center gap-2 text-sm">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--brand)] text-[var(--brand-foreground)]">
              {Icon.shield("h-3.5 w-3.5")}
            </span>
            <BrandWordmark className="text-base" />
          </div>
          <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
            {BRAND.tagline}
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:gap-6">
          <a href="/pricing" className="hover:text-[var(--foreground)]">
            Pricing
          </a>
          <a href="/privacy" className="hover:text-[var(--foreground)]">
            Privacy
          </a>
          <a href="/terms" className="hover:text-[var(--foreground)]">
            Terms
          </a>
          <a href="/security" className="hover:text-[var(--foreground)]">
            Security
          </a>
          <a href="/signin" className="hover:text-[var(--foreground)]">
            Sign in
          </a>
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl border-t border-[var(--border)] px-4 py-5 text-xs text-[var(--muted-2)] sm:px-6">
        Built in India · For everyone who has ever hesitated before uploading a
        sensitive document.
      </div>
    </footer>
  );
}
