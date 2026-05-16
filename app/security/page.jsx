import LegalShell from "../components/LegalShell";

export const metadata = {
  title: "Security — DocZip",
  description: "How DocZip protects your account and data.",
};

export default function SecurityPage() {
  return (
    <LegalShell title="Security" updated="May 10, 2026">
      <h2 className="mt-6 text-base font-semibold text-[var(--foreground)]">
        Architecture
      </h2>
      <ul className="ml-5 list-disc">
        <li>
          PDF processing runs entirely client-side in a sandboxed Web Worker.
          File bytes never leave the browser.
        </li>
        <li>
          The web app is HTTPS-only with HSTS, CSP, and modern cookie flags
          (httpOnly, sameSite=lax, secure in production).
        </li>
        <li>
          Auth uses signed magic links with 15-minute single-use tokens and
          HMAC-bound session cookies.
        </li>
      </ul>

      <h2 className="mt-8 text-base font-semibold text-[var(--foreground)]">
        Reporting issues
      </h2>
      <p>
        Found a vulnerability? Email{" "}
        <a className="underline" href="mailto:security@doczip.in">
          security@doczip.in
        </a>
        . We aim to acknowledge within 48 hours and fix critical issues within
        7 days. Coordinated disclosure is appreciated.
      </p>

      <h2 className="mt-8 text-base font-semibold text-[var(--foreground)]">
        Verifying our claims
      </h2>
      <p>
        Open DevTools → Network and run any tool. You should see zero outbound
        requests carrying your file bytes. The PrivacyBadge in the workspace
        also shows a live count of network requests on the page.
      </p>
    </LegalShell>
  );
}
