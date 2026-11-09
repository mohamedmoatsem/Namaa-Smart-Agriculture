import { Router } from "express";
import { db } from "@workspace/db";
import { satelliteDataTable, usersTable, farmsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { authenticate, type AuthenticatedRequest } from "../middlewares/authenticate.js";
import type { Request, Response } from "express";

const router = Router();

function getNdviCategory(ndvi: number): string {
  if (ndvi < 0.1) return "bare_soil";
  if (ndvi < 0.3) return "sparse_vegetation";
  if (ndvi < 0.6) return "moderate_vegetation";
  return "dense_vegetation";
}

function getNdviAnalysis(ndvi: number, ndviCategory: string, cloudCoverage: number): string {
  const cloudNote = cloudCoverage > 20 ? ` Note: ${Math.round(cloudCoverage)}% cloud coverage may affect data accuracy.` : "";
  if (ndviCategory === "bare_soil") {
    return `NDVI of ${ndvi.toFixed(3)} indicates bare or heavily stressed soil. Immediate intervention recommended — check for crop failure, drought stress, or recent harvest.${cloudNote}`;
  }
  if (ndviCategory === "sparse_vegetation") {
    return `NDVI of ${ndvi.toFixed(3)} indicates sparse vegetation. The crop shows signs of stress — possible causes include drought, nutrient deficiency, or pest damage. Consider irrigation and soil testing.${cloudNote}`;
  }
  if (ndviCategory === "moderate_vegetation") {
    return `NDVI of ${ndvi.toFixed(3)} indicates moderate vegetation health. The crop is growing satisfactorily. Continue current management and monitor for any decline.${cloudNote}`;
  }
  return `NDVI of ${ndvi.toFixed(3)} indicates dense, healthy vegetation. Excellent crop condition. Current agronomic practices are working well.${cloudNote}`;
}

function simulateNdvi(farmId: number): { ndviIndex: number; cloudCoverage: number } {
  const seed = (farmId * 17 + Date.now() / 86400000) % 100;
  const ndviIndex = 0.15 + (Math.sin(seed) * 0.5 + 0.5) * 0.65;
  const cloudCoverage = Math.abs(Math.cos(seed * 1.7)) * 40;
  return {
    ndviIndex: Math.round(ndviIndex * 1000) / 1000,
    cloudCoverage: Math.round(cloudCoverage * 10) / 10,
  };
}

router.get("/satellite/ndvi/:farmId", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const farmId = Number.parseInt(String(req.params["farmId"]), 10);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user || user.subscriptionTier !== "premium") {
    res.status(403).json({ error: "ForbiddenError", message: "Premium subscription required to access satellite monitoring" });
    return;
  }

  const [farm] = await db.select().from(farmsTable)
    .where(and(eq(farmsTable.id, farmId), eq(farmsTable.userId, userId)))
    .limit(1);
  if (!farm) {
    res.status(404).json({ error: "NotFound", message: "Farm not found" });
    return;
  }

  const { ndviIndex, cloudCoverage } = simulateNdvi(farmId);
  const ndviCategory = getNdviCategory(ndviIndex);
  const analysis = getNdviAnalysis(ndviIndex, ndviCategory, cloudCoverage);

  const [record] = await db.insert(satelliteDataTable).values({
    farmId,
    ndviIndex,
    ndviCategory,
    cloudCoverage,
    imageUrl: null,
    capturedAt: new Date(),
    analysis,
  }).returning();

  res.json({
    id: record.id,
    farmId: record.farmId,
    ndviIndex: record.ndviIndex,
    ndviCategory: record.ndviCategory,
    cloudCoverage: record.cloudCoverage,
    imageUrl: record.imageUrl,
    capturedAt: record.capturedAt.toISOString(),
    analysis: record.analysis,
  });
});

router.get("/satellite/history/:farmId", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const farmId = Number.parseInt(String(req.params["farmId"]), 10);
  const limit = req.query["limit"] ? parseInt(req.query["limit"] as string) : 10;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user || user.subscriptionTier !== "premium") {
    res.status(403).json({ error: "ForbiddenError", message: "Premium subscription required" });
    return;
  }

  const records = await db.select().from(satelliteDataTable)
    .where(eq(satelliteDataTable.farmId, farmId))
    .orderBy(desc(satelliteDataTable.capturedAt))
    .limit(limit);

  res.json(records.map(r => ({
    id: r.id,
    farmId: r.farmId,
    ndviIndex: r.ndviIndex,
    ndviCategory: r.ndviCategory,
    cloudCoverage: r.cloudCoverage,
    imageUrl: r.imageUrl,
    capturedAt: r.capturedAt.toISOString(),
    analysis: r.analysis,
  })));
});

export default router;
