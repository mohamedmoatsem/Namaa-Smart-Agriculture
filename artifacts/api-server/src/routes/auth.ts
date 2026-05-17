import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { signToken } from "../lib/auth.js";
import { authenticate, type AuthenticatedRequest } from "../middlewares/authenticate.js";
import type { Request, Response } from "express";

const router = Router();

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
  res.status(201).json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      location: user.location,
      subscriptionTier: user.subscriptionTier,
      createdAt: user.createdAt.toISOString(),
    },
  });
});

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
  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      location: user.location,
      subscriptionTier: user.subscriptionTier,
      createdAt: user.createdAt.toISOString(),
    },
  });
});

router.get("/auth/me", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) {
    res.status(404).json({ error: "NotFound", message: "User not found" });
    return;
  }
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    location: user.location,
    subscriptionTier: user.subscriptionTier,
    createdAt: user.createdAt.toISOString(),
  });
});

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

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    location: user.location,
    subscriptionTier: user.subscriptionTier,
    createdAt: user.createdAt.toISOString(),
  });
});

export default router;
