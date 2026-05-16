import LegalShell from "../components/LegalShell";

export const metadata = {
  title: "Terms — DocZip",
  description: "DocZip terms of service.",
};

export default function TermsPage() {
  return (
    <LegalShell title="Terms of service" updated="May 10, 2026">
      <p>
        Welcome to DocZip. By using the service you agree to these terms. The
        service is provided on an &ldquo;as is&rdquo; basis without warranties
        of any kind. Standard SaaS terms apply, in plain language:
      </p>
      <h2 className="mt-8 text-base font-semibold text-[var(--foreground)]">
        Acceptable use
      </h2>
      <ul className="ml-5 list-disc">
        <li>Don&apos;t process content you don&apos;t have rights to.</li>
        <li>Don&apos;t try to break the service or other users&apos; sessions.</li>
        <li>Don&apos;t use the API to scrape, mine, or proxy traffic.</li>
      </ul>

      <h2 className="mt-8 text-base font-semibold text-[var(--foreground)]">
        Subscriptions
      </h2>
      <p>
        Paid plans renew automatically until you cancel. You can cancel at any
        time from the billing portal; your plan continues until the end of the
        current period.
      </p>

      <h2 className="mt-8 text-base font-semibold text-[var(--foreground)]">
        Liability
      </h2>
      <p>
        DocZip&apos;s total liability is capped at the amount you paid in the
        twelve months before the event giving rise to a claim, or USD 100,
        whichever is greater.
      </p>

      <h2 className="mt-8 text-base font-semibold text-[var(--foreground)]">
        Contact
      </h2>
      <p>
        Questions? Email{" "}
        <a className="underline" href="mailto:hello@doczip.in">
          hello@doczip.in
        </a>
        .
      </p>
    </LegalShell>
  );
}
