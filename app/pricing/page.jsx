import Nav from "../components/Nav";
import Footer from "../components/Footer";
import PricingTable from "../components/PricingTable";
import { PLANS, PLAN_ORDER } from "../../lib/billing/plans.js";
import { getCurrentUser } from "../../lib/auth/server.js";

export const metadata = {
  title: "Pricing — DocZip",
  description:
    "Pay for batches, OCR, and team workspaces. Local PDF tools stay free, forever.",
};

export default async function PricingPage() {
  const user = await getCurrentUser();
  const plans = PLAN_ORDER.map((id) => PLANS[id]);
  return (
    <div>
      <Nav />
      <main>
        <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="text-xs uppercase tracking-widest text-[var(--brand)]">
              Pricing
            </div>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
              Free for what matters. Pay for the heavy stuff.
            </h1>
            <p className="mt-4 text-[var(--muted)]">
              Every tool runs in your browser on every plan. Upgrades unlock
              size, batch and team conveniences — never your basic privacy.
            </p>
          </div>
          <div className="mt-12">
            <PricingTable plans={plans} signedIn={!!user} />
          </div>
        </section>
        <section className="border-t border-[var(--border)] bg-[var(--surface)]/40">
          <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight">FAQ</h2>
            <dl className="mt-8 flex flex-col gap-6">
              <Faq
                q="Do you ever upload my files?"
                a="No. PDFs are read into memory by your browser and processed by JavaScript / WebAssembly running on your machine. Open DevTools → Network — you'll see zero file uploads."
              />
              <Faq
                q="Can I cancel anytime?"
                a="Yes. Cancel in one click from your billing portal. You'll keep Pro features until the end of the period."
              />
              <Faq
                q="Is there a free trial?"
                a="Free tier is permanent — not a trial. Pro is the right call when you need batch, OCR, or larger files."
              />
              <Faq
                q="Do you support team billing?"
                a="The Team plan ships in Phase 2. Individual seats convert seamlessly."
              />
            </dl>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Faq({ q, a }) {
  return (
    <div>
      <dt className="text-sm font-semibold">{q}</dt>
      <dd className="mt-1 text-sm text-[var(--muted)]">{a}</dd>
    </div>
  );
}
