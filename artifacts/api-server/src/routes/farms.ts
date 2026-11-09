import { Router } from "express";
import { db } from "@workspace/db";
import { farmsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authenticate, type AuthenticatedRequest } from "../middlewares/authenticate.js";
import type { Request, Response } from "express";

const router = Router();

function formatFarm(farm: typeof farmsTable.$inferSelect) {
  return {
    id: farm.id,
    userId: farm.userId,
    name: farm.name,
    location: farm.location,
    areaHectares: farm.areaHectares ? Number(farm.areaHectares) : null,
    soilType: farm.soilType,
    cropType: farm.cropType,
    notes: farm.notes,
    createdAt: farm.createdAt.toISOString(),
    updatedAt: farm.updatedAt.toISOString(),
  };
}

router.get("/farms", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const farms = await db.select().from(farmsTable).where(eq(farmsTable.userId, userId));
  res.json(farms.map(formatFarm));
});

router.post("/farms", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const { name, location, areaHectares, soilType, cropType, notes } = req.body;
  if (!name || !location || !soilType || !cropType) {
    res.status(400).json({ error: "ValidationError", message: "Name, location, soilType and cropType are required" });
    return;
  }

  const [farm] = await db.insert(farmsTable).values({
    userId,
    name,
    location,
    areaHectares: areaHectares?.toString() ?? null,
    soilType,
    cropType,
    notes: notes ?? null,
  }).returning();

  res.status(201).json(formatFarm(farm));
});

router.get("/farms/:farmId", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const farmId = Number.parseInt(String(req.params["farmId"]), 10);
  const [farm] = await db.select().from(farmsTable)
    .where(and(eq(farmsTable.id, farmId), eq(farmsTable.userId, userId)))
    .limit(1);

  if (!farm) {
    res.status(404).json({ error: "NotFound", message: "Farm not found" });
    return;
  }
  res.json(formatFarm(farm));
});

router.put("/farms/:farmId", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const farmId = Number.parseInt(String(req.params["farmId"]), 10);
  const { name, location, areaHectares, soilType, cropType, notes } = req.body;

  const existing = await db.select().from(farmsTable)
    .where(and(eq(farmsTable.id, farmId), eq(farmsTable.userId, userId)))
    .limit(1);
  if (!existing[0]) {
    res.status(404).json({ error: "NotFound", message: "Farm not found" });
    return;
  }

  const [farm] = await db.update(farmsTable)
    .set({
      name: name ?? existing[0].name,
      location: location ?? existing[0].location,
      areaHectares: areaHectares?.toString() ?? existing[0].areaHectares,
      soilType: soilType ?? existing[0].soilType,
      cropType: cropType ?? existing[0].cropType,
      notes: notes ?? existing[0].notes,
      updatedAt: new Date(),
    })
    .where(eq(farmsTable.id, farmId))
    .returning();

  res.json(formatFarm(farm));
});

router.delete("/farms/:farmId", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const farmId = Number.parseInt(String(req.params["farmId"]), 10);

  const existing = await db.select().from(farmsTable)
    .where(and(eq(farmsTable.id, farmId), eq(farmsTable.userId, userId)))
    .limit(1);
  if (!existing[0]) {
    res.status(404).json({ error: "NotFound", message: "Farm not found" });
    return;
  }

  await db.delete(farmsTable).where(eq(farmsTable.id, farmId));
  res.json({ success: true, message: "Farm deleted successfully" });
});

export default router;
