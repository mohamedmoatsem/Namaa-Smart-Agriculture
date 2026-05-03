/**
 * access.ts — Centralised access-control helpers for Namaa (نماء)
 *
 * BYPASS_EMAILS: users who always receive full Premium access regardless of
 *   their DB subscription tier. No payment required. Add developer / tester
 *   emails here. The list is read only at server startup.
 *
 * ACTIVATION_CODES: one-time codes that, when redeemed, upgrade the calling
 *   user's subscription tier to "premium" in the database permanently.
 *
 * ADMIN_EMAILS: users who can access /api/admin/* routes.
 *   Currently the same set as BYPASS_EMAILS.
 */

// ─── Bypass (always-premium) emails ──────────────────────────────────────────
export const BYPASS_EMAILS = new Set<string>([
  "mohamedmoatsem97@gmail.com",
  "ahmed@namaa.sd", // demo / seed account
]);

// ─── Admin emails (access to /api/admin/* routes) ────────────────────────────
export const ADMIN_EMAILS = BYPASS_EMAILS; // same set for now

// ─── Activation codes ────────────────────────────────────────────────────────
// Add or rotate codes here without touching any other file.
export const ACTIVATION_CODES = new Set<string>([
  "NAMAA2026",     // public beta code
  "FARM_PREMIUM",  // tester / demo code
  "SUDAN_GROW",    // partner / investor demo
  "DEV_BYPASS",    // developer shortcut
]);

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Returns true when the user should be treated as Premium, regardless of DB tier. */
export function hasFullAccess(email: string, subscriptionTier: string): boolean {
  return subscriptionTier === "premium" || BYPASS_EMAILS.has(email);
}

/** Effective subscription tier shown to the client. */
export function effectiveTier(email: string, subscriptionTier: string): "free" | "premium" {
  return hasFullAccess(email, subscriptionTier) ? "premium" : "free";
}

/** True when the user may access /api/admin/* routes. */
export function isAdminEmail(email: string): boolean {
  return ADMIN_EMAILS.has(email);
}

/** True when the email has a hardcoded bypass (not just DB premium). */
export function isBypassEmail(email: string): boolean {
  return BYPASS_EMAILS.has(email);
}
