/**
 * Plan catalogue. Single source of truth for pricing, limits and Stripe
 * price IDs. The PricingTable, plan gates and Stripe checkout all read from
 * here so changes stay in lockstep.
 */
export const PLANS = {
  free: {
    id: "free",
    name: "Free",
    tagline: "Local tools, forever",
    priceMonthly: 0,
    priceYearly: 0,
    stripePriceMonthly: null,
    stripePriceYearly: null,
    cta: "Start free",
    features: [
      "Every tool runs in your browser",
      "Up to 25 files / day",
      "Files up to 50 MB",
      "No file uploads, ever",
    ],
    limits: {
      jobsPerDay: 25,
      maxFileBytes: 50 * 1024 * 1024,
      batchSize: 1,
      ocr: false,
      cloudHistory: false,
    },
  },
  pro: {
    id: "pro",
    name: "Pro",
    tagline: "For professionals",
    priceMonthly: 6,
    priceYearly: 60,
    stripePriceMonthly: process.env.STRIPE_PRICE_PRO_MONTHLY || null,
    stripePriceYearly: process.env.STRIPE_PRICE_PRO_YEARLY || null,
    cta: "Upgrade to Pro",
    features: [
      "Everything in Free",
      "Unlimited daily files",
      "Files up to 500 MB",
      "Batch up to 50 files at once",
      "OCR for scanned PDFs",
      "Optional encrypted cloud history",
    ],
    limits: {
      jobsPerDay: Infinity,
      maxFileBytes: 500 * 1024 * 1024,
      batchSize: 50,
      ocr: true,
      cloudHistory: true,
    },
  },
  team: {
    id: "team",
    name: "Team",
    tagline: "Shared workspaces",
    priceMonthly: 24,
    priceYearly: 240,
    stripePriceMonthly: process.env.STRIPE_PRICE_TEAM_MONTHLY || null,
    stripePriceYearly: process.env.STRIPE_PRICE_TEAM_YEARLY || null,
    cta: "Start a team",
    features: [
      "Everything in Pro",
      "Up to 5 seats",
      "Shared project folders",
      "Audit trail for cloud jobs",
      "Priority email support",
    ],
    limits: {
      jobsPerDay: Infinity,
      maxFileBytes: 1024 * 1024 * 1024,
      batchSize: 200,
      ocr: true,
      cloudHistory: true,
      seats: 5,
    },
  },
};

export const PLAN_ORDER = ["free", "pro", "team"];

export function getPlan(id) {
  return PLANS[id] || PLANS.free;
}
