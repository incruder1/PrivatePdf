/**
 * Tiny data-access layer.
 *
 * Today: a JSON-file dev store. Tomorrow: drop in a Postgres adapter that
 * implements the same exports. The route handlers and server actions only
 * depend on these named functions, so swapping the backing store is a
 * one-file change in this module.
 */
import * as jsonStore from "./json-store.js";

const driver = jsonStore;

export const {
  findUserByEmail,
  findUserById,
  upsertUserByEmail,
  updateUser,
  createMagicToken,
  consumeMagicToken,
  createSession,
  findSession,
  deleteSession,
  recordJob,
  recentJobs,
  recordUsageEvent,
  jobsTodayForUser,
  jobsTodayForAnon,
  upsertSubscription,
  getStore,
} = driver;

export const dbDriverName = process.env.DATABASE_URL ? "postgres-pending" : "json";
