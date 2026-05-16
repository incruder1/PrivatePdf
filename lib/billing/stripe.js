/**
 * Lazy Stripe client. We don't construct the SDK until something actually
 * needs to call Stripe so the test-mode skeleton can run without keys.
 */
let _stripe = null;

export function isStripeConfigured() {
  return !!(process.env.STRIPE_SECRET_KEY || "").trim();
}

export async function getStripe() {
  if (!isStripeConfigured()) return null;
  if (_stripe) return _stripe;
  const { default: Stripe } = await import("stripe");
  _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2024-06-20",
  });
  return _stripe;
}
