/**
 * admin.ts — Admin-only routes for Namaa (نماء)
 *
 * All routes require the caller's email to be in ADMIN_EMAILS.
 * Regular JWT authentication still applies via the authenticate middleware.
 *
 * Endpoints
 * ─────────
 *  GET  /api/admin/users                  — list all users
 *  PUT  /api/admin/users/:id/subscription — set any user's tier
 */

import { Router } from "express";
import { desc, eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { authenticate, type AuthenticatedRequest } from "../middlewares/authenticate.js";
import { isAdminEmail, effectiveTier, isBypassEmail } from "../lib/access.js";
import type { Request, Response } from "express";

const router = Router();

// ─── Guard ───────────────────────────────────────────────────────────────────

function requireAdmin(req: Request, res: Response): boolean {
  const { userEmail } = req as AuthenticatedRequest;
  if (!isAdminEmail(userEmail)) {
    res.status(403).json({ error: "ForbiddenError", message: "Admin access required" });
    return false;
  }
  return true;
}

// ─── GET /api/admin/users ────────────────────────────────────────────────────

router.get("/admin/users", authenticate, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;

  const users = await db
    .select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      phone: usersTable.phone,
      location: usersTable.location,
      subscriptionTier: usersTable.subscriptionTier,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable)
    .orderBy(desc(usersTable.createdAt));

  res.json(
    users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      location: u.location,
      subscriptionTier: u.subscriptionTier,
      effectiveTier: effectiveTier(u.email, u.subscriptionTier),
      isBypass: isBypassEmail(u.email),
      createdAt: u.createdAt.toISOString(),
    }))
  );
});

// ─── PUT /api/admin/users/:id/subscription ───────────────────────────────────

router.put("/admin/users/:id/subscription", authenticate, async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;

  const targetId = parseInt(String(req.params["id"]), 10);
  if (isNaN(targetId)) {
    res.status(400).json({ error: "ValidationError", message: "Invalid user id" });
    return;
  }

  const { tier } = req.body as { tier?: string };
  if (!tier || !["free", "premium"].includes(tier)) {
    res.status(400).json({ error: "ValidationError", message: "tier must be 'free' or 'premium'" });
    return;
  }

  const [user] = await db
    .update(usersTable)
    .set({ subscriptionTier: tier })
    .where(eq(usersTable.id, targetId))
    .returning();

  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found" });
    return;
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    subscriptionTier: user.subscriptionTier,
    effectiveTier: effectiveTier(user.email, user.subscriptionTier),
    isBypass: isBypassEmail(user.email),
  });
});

export default router;
