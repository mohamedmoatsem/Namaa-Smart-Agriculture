import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { signToken } from "../lib/auth.js";
import { authenticate, type AuthenticatedRequest } from "../middlewares/authenticate.js";
import {
  effectiveTier,
  isAdminEmail,
  isBypassEmail,
  ACTIVATION_CODES,
} from "../lib/access.js";
import type { Request, Response } from "express";

const router = Router();

/** Shared user shape returned by every auth endpoint. */
function formatUser(user: {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  location: string | null;
  subscriptionTier: string;
  createdAt: Date;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    location: user.location,
    // Always return the *effective* tier so bypass users see "premium" immediately
    subscriptionTier: effectiveTier(user.email, user.subscriptionTier),
    isAdmin: isAdminEmail(user.email),
    isBypass: isBypassEmail(user.email),
    createdAt: user.createdAt.toISOString(),
  };
}

// ─── POST /auth/register ──────────────────────────────────────────────────────

router.post("/auth/register", async (req: Request, res: Response) => {
  const { name, email, password, phone, location } = req.body;
  if (!name || !email || !password) {
    res.status(400).json({ error: "ValidationError", message: "Name, email and password are required" });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: "ValidationError", message: "Password must be at least 6 characters" });
    return;
  }

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    res.status(400).json({ error: "ConflictError", message: "Email already registered" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [user] = await db.insert(usersTable).values({
    name,
    email,
    passwordHash,
    phone: phone ?? null,
    location: location ?? null,
    subscriptionTier: "free",
  }).returning();

  const token = signToken({ userId: user.id, email: user.email });
  res.status(201).json({ token, user: formatUser(user) });
});

// ─── POST /auth/login ─────────────────────────────────────────────────────────

router.post("/auth/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "ValidationError", message: "Email and password are required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user) {
    res.status(401).json({ error: "AuthError", message: "Invalid email or password" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "AuthError", message: "Invalid email or password" });
    return;
  }

  const token = signToken({ userId: user.id, email: user.email });
  res.json({ token, user: formatUser(user) });
});

// ─── GET /auth/me ─────────────────────────────────────────────────────────────

router.get("/auth/me", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found" });
    return;
  }
  res.json(formatUser(user));
});

// ─── PUT /auth/me/subscription ────────────────────────────────────────────────

router.put("/auth/me/subscription", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const { tier } = req.body;
  if (!["free", "premium"].includes(tier)) {
    res.status(400).json({ error: "ValidationError", message: "Tier must be 'free' or 'premium'" });
    return;
  }

  const [user] = await db.update(usersTable)
    .set({ subscriptionTier: tier })
    .where(eq(usersTable.id, userId))
    .returning();

  res.json(formatUser(user));
});

// ─── POST /auth/activate ─────────────────────────────────────────────────────
// Redeem an activation code → upgrades the calling user to premium in the DB.

router.post("/auth/activate", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const { code } = req.body as { code?: string };

  if (!code || !ACTIVATION_CODES.has(code.trim().toUpperCase())) {
    res.status(400).json({ error: "InvalidCode", message: "Activation code is invalid or expired" });
    return;
  }

  const [user] = await db.update(usersTable)
    .set({ subscriptionTier: "premium" })
    .where(eq(usersTable.id, userId))
    .returning();

  res.json({ success: true, user: formatUser(user) });
});

export default router;
