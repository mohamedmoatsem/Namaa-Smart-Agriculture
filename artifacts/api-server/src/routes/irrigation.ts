import { Router } from "express";
import { db } from "@workspace/db";
import { irrigationLogsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { authenticate, type AuthenticatedRequest } from "../middlewares/authenticate.js";
import { computeIrrigation } from "../lib/irrigation.js";
import type { Request, Response } from "express";

const router = Router();

router.post("/irrigation/recommend", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const { temperature, humidity, soilType, cropType, cropGrowthStage, farmId, lastIrrigatedHoursAgo } = req.body;

  if (temperature === undefined || humidity === undefined || !soilType || !cropType || !cropGrowthStage) {
    res.status(400).json({ error: "ValidationError", message: "temperature, humidity, soilType, cropType and cropGrowthStage are required" });
    return;
  }

  const result = computeIrrigation({
    temperature,
    humidity,
    soilType,
    cropType,
    cropGrowthStage,
    lastIrrigatedHoursAgo,
  });

  const [log] = await db.insert(irrigationLogsTable).values({
    userId,
    farmId: farmId ?? null,
    temperature,
    humidity,
    soilType,
    cropType,
    cropGrowthStage,
    shouldIrrigateNow: result.shouldIrrigateNow,
    nextIrrigationHours: result.nextIrrigationHours,
    waterAmountLitersPerHectare: result.waterAmountLitersPerHectare,
    reasoning: result.reasoning,
  }).returning();

  res.json({ ...result, logId: log.id });
});

router.get("/irrigation/logs", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const farmId = req.query["farmId"] ? parseInt(req.query["farmId"] as string) : undefined;
  const limit = req.query["limit"] ? parseInt(req.query["limit"] as string) : 20;

  let query = db.select().from(irrigationLogsTable)
    .where(eq(irrigationLogsTable.userId, userId))
    .orderBy(desc(irrigationLogsTable.createdAt))
    .limit(limit);

  if (farmId) {
    query = db.select().from(irrigationLogsTable)
      .where(and(eq(irrigationLogsTable.userId, userId), eq(irrigationLogsTable.farmId, farmId)))
      .orderBy(desc(irrigationLogsTable.createdAt))
      .limit(limit);
  }

  const logs = await query;
  res.json(logs.map(log => ({
    id: log.id,
    userId: log.userId,
    farmId: log.farmId,
    temperature: log.temperature,
    humidity: log.humidity,
    soilType: log.soilType,
    cropType: log.cropType,
    cropGrowthStage: log.cropGrowthStage,
    shouldIrrigateNow: log.shouldIrrigateNow,
    nextIrrigationHours: log.nextIrrigationHours,
    waterAmountLitersPerHectare: log.waterAmountLitersPerHectare,
    reasoning: log.reasoning,
    createdAt: log.createdAt.toISOString(),
  })));
});

export default router;
