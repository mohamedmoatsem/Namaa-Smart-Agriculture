import { Router } from "express";
import { db } from "@workspace/db";
import { farmsTable, cropHealthRecordsTable, irrigationLogsTable, usersTable } from "@workspace/db";
import { eq, gte, desc, sql } from "drizzle-orm";
import { authenticate, type AuthenticatedRequest } from "../middlewares/authenticate.js";
import type { Request, Response } from "express";

const router = Router();

router.get("/dashboard/summary", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  const farms = await db.select().from(farmsTable).where(eq(farmsTable.userId, userId));
  const cropChecks = await db.select().from(cropHealthRecordsTable)
    .where(eq(cropHealthRecordsTable.userId, userId));
  const monthlyChecks = cropChecks.filter(r => r.createdAt >= startOfMonth);
  const irrigationLogsAll = await db.select().from(irrigationLogsTable)
    .where(eq(irrigationLogsTable.userId, userId));
  const monthlyIrrigation = irrigationLogsAll.filter(r => r.createdAt >= startOfMonth);

  const totalAreaHectares = farms.reduce((sum, f) => sum + (f.areaHectares ? Number(f.areaHectares) : 0), 0);

  const healthyFarmsCount = cropChecks.filter(r => r.severity === "healthy").length;
  const farmsWithIssues = cropChecks.filter(r => ["moderate", "severe"].includes(r.severity)).length;

  const recentDisease = cropChecks
    .filter(r => r.severity !== "healthy")
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0]?.disease ?? null;

  res.json({
    totalFarms: farms.length,
    totalAreaHectares: Math.round(totalAreaHectares * 10) / 10,
    cropHealthChecksThisMonth: monthlyChecks.length,
    irrigationLogsThisMonth: monthlyIrrigation.length,
    healthyFarmsCount,
    farmsWithIssues,
    subscriptionTier: user?.subscriptionTier ?? "free",
    recentDisease,
    averageNdvi: null,
  });
});

router.get("/dashboard/activity", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const limit = req.query["limit"] ? parseInt(req.query["limit"] as string) : 10;

  const recentChecks = await db.select({
    id: cropHealthRecordsTable.id,
    disease: cropHealthRecordsTable.disease,
    severity: cropHealthRecordsTable.severity,
    cropType: cropHealthRecordsTable.cropType,
    farmId: cropHealthRecordsTable.farmId,
    createdAt: cropHealthRecordsTable.createdAt,
  }).from(cropHealthRecordsTable)
    .where(eq(cropHealthRecordsTable.userId, userId))
    .orderBy(desc(cropHealthRecordsTable.createdAt))
    .limit(limit);

  const recentIrrigation = await db.select({
    id: irrigationLogsTable.id,
    cropType: irrigationLogsTable.cropType,
    shouldIrrigateNow: irrigationLogsTable.shouldIrrigateNow,
    farmId: irrigationLogsTable.farmId,
    createdAt: irrigationLogsTable.createdAt,
  }).from(irrigationLogsTable)
    .where(eq(irrigationLogsTable.userId, userId))
    .orderBy(desc(irrigationLogsTable.createdAt))
    .limit(limit);

  const recentFarms = await db.select({
    id: farmsTable.id,
    name: farmsTable.name,
    createdAt: farmsTable.createdAt,
  }).from(farmsTable)
    .where(eq(farmsTable.userId, userId))
    .orderBy(desc(farmsTable.createdAt))
    .limit(5);

  const activities = [
    ...recentChecks.map(r => ({
      id: `check-${r.id}`,
      type: "crop_health_check" as const,
      title: r.severity === "healthy" ? "Plant is Healthy" : `Disease Detected: ${r.disease.split("(")[0]?.trim()}`,
      description: `${r.cropType} crop analysis - ${r.severity} severity`,
      farmName: null,
      severity: r.severity,
      createdAt: r.createdAt.toISOString(),
    })),
    ...recentIrrigation.map(r => ({
      id: `irrigation-${r.id}`,
      type: "irrigation_log" as const,
      title: r.shouldIrrigateNow ? "Irrigation Needed Now" : "Irrigation Schedule Updated",
      description: `${r.cropType} crop - ${r.shouldIrrigateNow ? "Irrigate immediately" : "Next irrigation scheduled"}`,
      farmName: null,
      severity: null,
      createdAt: r.createdAt.toISOString(),
    })),
    ...recentFarms.map(f => ({
      id: `farm-${f.id}`,
      type: "farm_added" as const,
      title: "Farm Added",
      description: `New farm "${f.name}" registered`,
      farmName: f.name,
      severity: null,
      createdAt: f.createdAt.toISOString(),
    })),
  ];

  activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json(activities.slice(0, limit));
});

export default router;
