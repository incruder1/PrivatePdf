import { NextResponse } from "next/server";
import { getStripe, isStripeConfigured } from "../../../../lib/billing/stripe.js";
import {
  findUserById,
  updateUser,
  upsertSubscription,
} from "../../../../lib/db/index.js";
import { captureException } from "../../../../lib/observability/error.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "";

export async function POST(request) {
  if (!isStripeConfigured() || !WEBHOOK_SECRET) {
    return NextResponse.json(
      { ok: false, error: "Stripe webhook not configured." },
      { status: 503 }
    );
  }

  const stripe = await getStripe();
  const sig = request.headers.get("stripe-signature");
  const raw = await request.text();

  let event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, WEBHOOK_SECRET);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: `bad-signature: ${err.message}` },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object;
        const userId = s.metadata?.userId;
        const planId = s.metadata?.planId;
        if (userId && planId) {
          await updateUser(userId, {
            plan: planId,
            stripe_customer_id: s.customer || null,
          });
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object;
        const userId = sub.metadata?.userId;
        const planId =
          sub.metadata?.planId ||
          (sub.status === "active" ? "pro" : "free");
        if (userId && (await findUserById(userId))) {
          await upsertSubscription({
            user_id: userId,
            stripe_subscription_id: sub.id,
            status: sub.status,
            plan: planId,
            current_period_end: sub.current_period_end
              ? new Date(sub.current_period_end * 1000).toISOString()
              : null,
            cancel_at_period_end: !!sub.cancel_at_period_end,
          });
          if (event.type === "customer.subscription.deleted") {
            await updateUser(userId, { plan: "free" });
          } else if (sub.status === "active") {
            await updateUser(userId, { plan: planId });
          }
        }
        break;
      }
      default:
      // Ignored events still ack 200 — Stripe expects fast acks.
    }
  } catch (err) {
    captureException(err, { route: "billing.webhook", type: event.type });
    // Stripe will retry on 5xx; only return error for genuine bugs.
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true, received: event.type });
}
