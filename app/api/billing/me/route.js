import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../../lib/auth/server.js";
import { getPlan } from "../../../../lib/billing/plans.js";
import { jobsTodayForUser } from "../../../../lib/db/index.js";
import { isStripeConfigured } from "../../../../lib/billing/stripe.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: true, signedIn: false });
  }
  const plan = getPlan(user.plan);
  const used = await jobsTodayForUser(user.id);
  return NextResponse.json({
    ok: true,
    signedIn: true,
    plan: {
      id: plan.id,
      name: plan.name,
      limits: {
        jobsPerDay:
          plan.limits.jobsPerDay === Infinity ? null : plan.limits.jobsPerDay,
        maxFileBytes: plan.limits.maxFileBytes,
        batchSize: plan.limits.batchSize,
      },
    },
    usage: { jobsToday: used },
    billing: {
      stripeConfigured: isStripeConfigured(),
      hasCustomer: !!user.stripe_customer_id,
    },
  });
}
