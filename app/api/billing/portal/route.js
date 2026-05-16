import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../../lib/auth/server.js";
import { getStripe, isStripeConfigured } from "../../../../lib/billing/stripe.js";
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
  if (!isStripeConfigured() || !user.stripe_customer_id) {
    return NextResponse.json(
      { ok: false, error: "No subscription to manage yet." },
      { status: 400 }
    );
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || new URL(request.url).origin;

  try {
    const stripe = await getStripe();
    const session = await stripe.billingPortal.sessions.create({
      customer: user.stripe_customer_id,
      return_url: `${baseUrl}/app/dashboard`,
    });
    // If the request is a plain form POST, follow the redirect inline.
    const accept = request.headers.get("accept") || "";
    if (!accept.includes("application/json")) {
      return NextResponse.redirect(session.url, { status: 303 });
    }
    return NextResponse.json({ ok: true, url: session.url });
  } catch (err) {
    captureException(err, { route: "billing.portal" });
    return NextResponse.json(
      { ok: false, error: "Portal unavailable." },
      { status: 502 }
    );
  }
}
