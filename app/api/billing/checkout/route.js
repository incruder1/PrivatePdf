import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../../lib/auth/server.js";
import { getPlan, PLANS } from "../../../../lib/billing/plans.js";
import { getStripe, isStripeConfigured } from "../../../../lib/billing/stripe.js";
import { updateUser } from "../../../../lib/db/index.js";
import { captureException } from "../../../../lib/observability/error.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Sign in first." },
      { status: 401 }
    );
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad-json" }, { status: 400 });
  }

  const planId = String(body.plan || "");
  const interval = body.interval === "yearly" ? "yearly" : "monthly";
  const plan = PLANS[planId];
  if (!plan || planId === "free") {
    return NextResponse.json(
      { ok: false, error: "Pick a paid plan." },
      { status: 400 }
    );
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || new URL(request.url).origin;

  if (!isStripeConfigured()) {
    // Test-mode skeleton: no Stripe key configured. Mark the user's plan and
    // bounce them to the dashboard so the upgrade flow is end-to-end testable
    // before billing is wired.
    await updateUser(user.id, { plan: planId });
    return NextResponse.json({
      ok: true,
      devMode: true,
      url: `${baseUrl}/app/dashboard?upgraded=${planId}`,
    });
  }

  const priceId =
    interval === "yearly" ? plan.stripePriceYearly : plan.stripePriceMonthly;
  if (!priceId) {
    return NextResponse.json(
      { ok: false, error: "Price not configured. Set STRIPE_PRICE_* env vars." },
      { status: 500 }
    );
  }

  try {
    const stripe = await getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      customer_email: user.stripe_customer_id ? undefined : user.email,
      customer: user.stripe_customer_id || undefined,
      success_url: `${baseUrl}/app/dashboard?upgraded=${planId}`,
      cancel_url: `${baseUrl}/pricing?canceled=1`,
      metadata: { userId: user.id, planId },
      subscription_data: {
        metadata: { userId: user.id, planId },
      },
      allow_promotion_codes: true,
    });
    return NextResponse.json({ ok: true, url: session.url });
  } catch (err) {
    captureException(err, { route: "billing.checkout" });
    return NextResponse.json(
      { ok: false, error: "Stripe checkout failed." },
      { status: 502 }
    );
  }
}
