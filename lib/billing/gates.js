/**
 * Plan-gated checks consumed by tool routes and the dashboard. Every call
 * goes through here so abuse-protection logic has exactly one home.
 */
import { jobsTodayForAnon, jobsTodayForUser } from "../db/index.js";
import { getPlan } from "./plans.js";

export async function checkRunAllowed({
  user,
  anonId,
  bytesIn = 0,
  batchSize = 1,
}) {
  const plan = getPlan(user?.plan || "free");

  if (bytesIn > plan.limits.maxFileBytes) {
    return {
      allowed: false,
      reason: "FILE_TOO_LARGE",
      message: `Files on the ${plan.name} plan are limited to ${formatBytes(
        plan.limits.maxFileBytes
      )}.`,
      upgrade: plan.id !== "team",
    };
  }
  if (batchSize > plan.limits.batchSize) {
    return {
      allowed: false,
      reason: "BATCH_TOO_LARGE",
      message: `${plan.name} allows up to ${plan.limits.batchSize} files per batch.`,
      upgrade: plan.id !== "team",
    };
  }

  // Anonymous users use a softer per-day cap so casual visitors aren't ever
  // surprised. Logged-in users use the plan's jobsPerDay.
  if (user) {
    const used = await jobsTodayForUser(user.id);
    if (used >= plan.limits.jobsPerDay) {
      return {
        allowed: false,
        reason: "DAILY_LIMIT",
        message: `Daily limit of ${plan.limits.jobsPerDay} files reached on the ${plan.name} plan.`,
        upgrade: plan.id !== "team",
      };
    }
  } else if (anonId) {
    const used = await jobsTodayForAnon(anonId);
    const ANON_LIMIT = 10;
    if (used >= ANON_LIMIT) {
      return {
        allowed: false,
        reason: "ANON_LIMIT",
        message: `Free anonymous use is capped at ${ANON_LIMIT} files / day. Sign in for more.`,
        upgrade: true,
      };
    }
  }

  return { allowed: true, plan };
}

function formatBytes(n) {
  if (n >= 1024 * 1024 * 1024) return `${(n / (1024 * 1024 * 1024)).toFixed(0)} GB`;
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(0)} MB`;
  return `${(n / 1024).toFixed(0)} KB`;
}
