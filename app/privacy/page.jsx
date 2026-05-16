import LegalShell from "../components/LegalShell";

export const metadata = {
  title: "Privacy — DocZip",
  description: "How DocZip handles your data. Spoiler: it mostly doesn't.",
};

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy policy" updated="May 10, 2026">
      <h2 className="mt-6 text-base font-semibold text-[var(--foreground)]">
        The short version
      </h2>
      <p>
        DocZip&apos;s PDF tools run entirely in your browser. We do not upload,
        store, or read the contents of files you process. The tool pages have
        a live network counter so you can verify this in real time.
      </p>

      <h2 className="mt-8 text-base font-semibold text-[var(--foreground)]">
        Data we do collect
      </h2>
      <ul className="ml-5 list-disc">
        <li>
          Account data: your email address and (optionally) name, used to sign
          you in via magic link.
        </li>
        <li>
          Operational telemetry: tool name, byte counts (sizes, never bytes),
          duration, and pseudonymous device id. Used to diagnose bugs and bill
          plan limits.
        </li>
        <li>
          Billing data: subscription state from Stripe. We never see your card.
        </li>
        <li>
          Server logs: standard request metadata (IP, user agent, path) for
          security and abuse mitigation, retained for 30 days.
        </li>
      </ul>

      <h2 className="mt-8 text-base font-semibold text-[var(--foreground)]">
        Data we never collect
      </h2>
      <ul className="ml-5 list-disc">
        <li>The contents of your documents.</li>
        <li>File names of locally-processed files.</li>
        <li>Any third-party advertising or behavioural analytics.</li>
      </ul>

      <h2 className="mt-8 text-base font-semibold text-[var(--foreground)]">
        Subprocessors
      </h2>
      <p>
        Hosting (Vercel), database (Postgres provider, e.g. Neon), payments
        (Stripe), error tracking (Sentry, optional). All are GDPR-aligned and
        bound by data-processing agreements.
      </p>

      <h2 className="mt-8 text-base font-semibold text-[var(--foreground)]">
        Your rights
      </h2>
      <p>
        Email{" "}
        <a className="underline" href="mailto:hello@doczip.in">
          hello@doczip.in
        </a>{" "}
        to access, correct, export, or delete your account data. We&apos;ll
        respond within 14 days.
      </p>
    </LegalShell>
  );
}
