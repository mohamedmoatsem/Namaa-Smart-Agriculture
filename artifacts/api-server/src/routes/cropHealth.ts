import { Router } from "express";
import { db } from "@workspace/db";
import { cropHealthRecordsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { authenticate, type AuthenticatedRequest } from "../middlewares/authenticate.js";
import type { Request, Response } from "express";

const router = Router();

interface DiseaseEntry {
  disease: string;
  weight: number;
  severity: "healthy" | "mild" | "moderate" | "severe";
  treatments: string[];
  preventionTips: string[];
}

const DISEASE_DATABASE: Record<string, DiseaseEntry[]> = {
  wheat: [
    {
      disease: "Healthy Plant",
      weight: 25,
      severity: "healthy",
      treatments: ["No treatment needed. Continue regular monitoring.", "Maintain current agronomic practices."],
      preventionTips: ["Rotate crops annually", "Use certified disease-free seeds", "Ensure proper field drainage", "Monitor regularly for early signs"],
    },
    {
      disease: "Wheat Rust (Puccinia striiformis)",
      weight: 30,
      severity: "moderate",
      treatments: ["Apply fungicide (propiconazole or tebuconazole) immediately", "Remove and destroy heavily infected plant material", "Improve air circulation between rows"],
      preventionTips: ["Plant rust-resistant wheat varieties", "Apply preventive fungicides at heading stage", "Avoid excessive nitrogen fertilization", "Scout fields weekly during growing season"],
    },
    {
      disease: "Fusarium Head Blight (Scab)",
      weight: 20,
      severity: "severe",
      treatments: ["Apply metconazole or prothioconazole fungicide at early flowering", "Avoid harvesting if severely affected", "Use grain dryers to reduce mycotoxin levels"],
      preventionTips: ["Plant resistant varieties", "Rotate with non-host crops (maize-free rotation)", "Avoid excessive nitrogen", "Spray fungicide at 50% anthesis"],
    },
    {
      disease: "Septoria Leaf Blotch",
      weight: 15,
      severity: "mild",
      treatments: ["Apply strobilurin or triazole fungicide", "Remove infected lower leaves", "Improve field drainage"],
      preventionTips: ["Use resistant varieties", "Avoid overhead irrigation", "Practice crop rotation", "Apply balanced fertilization"],
    },
    {
      disease: "Powdery Mildew (Blumeria graminis)",
      weight: 10,
      severity: "mild",
      treatments: ["Apply sulfur-based or systemic fungicide", "Reduce plant density by thinning", "Improve air circulation"],
      preventionTips: ["Plant resistant cultivars", "Avoid excessive nitrogen fertilizer", "Maintain optimal plant spacing", "Scout early in the season"],
    },
  ],
  sorghum: [
    {
      disease: "Healthy Plant",
      weight: 30,
      severity: "healthy",
      treatments: ["No treatment needed. Continue regular monitoring."],
      preventionTips: ["Rotate crops annually", "Monitor for pests weekly", "Maintain proper spacing for air circulation"],
    },
    {
      disease: "Sorghum Downy Mildew",
      weight: 25,
      severity: "moderate",
      treatments: ["Apply metalaxyl seed treatment", "Remove and destroy infected plants", "Apply systemic fungicide (metalaxyl-M)"],
      preventionTips: ["Use resistant varieties", "Treat seeds with fungicide before planting", "Avoid planting in poorly drained soils", "Rotate with non-sorghum crops"],
    },
    {
      disease: "Anthracnose (Colletotrichum sublineolum)",
      weight: 25,
      severity: "severe",
      treatments: ["Apply carbendazim or thiophanate-methyl fungicide", "Remove infected plant debris", "Improve field drainage"],
      preventionTips: ["Use resistant varieties", "Avoid wounding plants", "Practice crop rotation", "Plant in well-drained soils"],
    },
    {
      disease: "Charcoal Rot (Macrophomina phaseolina)",
      weight: 20,
      severity: "moderate",
      treatments: ["Improve soil moisture management", "Apply potassium fertilizer to improve plant vigor", "Harvest early if symptoms progress"],
      preventionTips: ["Avoid water stress during grain fill", "Plant early to avoid late-season heat stress", "Use tolerant varieties", "Rotate with non-host crops"],
    },
  ],
  sesame: [
    {
      disease: "Healthy Plant",
      weight: 30,
      severity: "healthy",
      treatments: ["No treatment needed."],
      preventionTips: ["Maintain proper plant spacing", "Ensure adequate drainage", "Monitor for pests and diseases regularly"],
    },
    {
      disease: "Phytophthora Blight",
      weight: 25,
      severity: "severe",
      treatments: ["Apply mefenoxam or fosetyl-Al fungicide", "Improve field drainage immediately", "Remove and destroy infected plants"],
      preventionTips: ["Plant in raised beds", "Avoid over-irrigation", "Use disease-free seeds", "Rotate with cereal crops"],
    },
    {
      disease: "Alternaria Leaf Spot",
      weight: 25,
      severity: "mild",
      treatments: ["Apply mancozeb or chlorothalonil fungicide", "Remove infected leaves", "Reduce leaf wetness by spacing plants properly"],
      preventionTips: ["Use certified disease-free seeds", "Avoid overhead irrigation", "Practice crop rotation", "Apply balanced fertilization"],
    },
    {
      disease: "Bacterial Blight (Pseudomonas syringae)",
      weight: 20,
      severity: "moderate",
      treatments: ["Apply copper-based bactericide", "Remove infected plant parts", "Avoid working in wet fields"],
      preventionTips: ["Use resistant varieties if available", "Avoid mechanical injury", "Practice sanitation", "Use certified seed"],
    },
  ],
  cotton: [
    {
      disease: "Healthy Plant",
      weight: 25,
      severity: "healthy",
      treatments: ["No treatment needed. Continue regular monitoring."],
      preventionTips: ["Monitor for cotton bollworm weekly", "Maintain optimal soil moisture", "Apply balanced fertilization"],
    },
    {
      disease: "Cotton Leaf Curl Virus",
      weight: 30,
      severity: "severe",
      treatments: ["Control whitefly vector with imidacloprid or thiamethoxam", "Remove and destroy infected plants", "Apply reflective mulch to deter whiteflies"],
      preventionTips: ["Plant resistant varieties", "Use insecticides to control whitefly early", "Practice crop rotation", "Remove crop residues after harvest"],
    },
    {
      disease: "Verticillium Wilt",
      weight: 25,
      severity: "moderate",
      treatments: ["No effective chemical cure available", "Improve soil drainage and aeration", "Apply potassium fertilizer to boost plant resistance"],
      preventionTips: ["Plant resistant varieties", "Practice long crop rotations (4+ years)", "Avoid introducing infected soil", "Reduce soil compaction"],
    },
    {
      disease: "Boll Rot (Fusarium spp.)",
      weight: 20,
      severity: "moderate",
      treatments: ["Apply thiophanate-methyl fungicide", "Improve air circulation", "Harvest early if severe"],
      preventionTips: ["Control insect damage that allows pathogen entry", "Maintain proper plant spacing", "Avoid excessive nitrogen", "Plant early-maturing varieties"],
    },
  ],
  default: [
    {
      disease: "Healthy Plant",
      weight: 30,
      severity: "healthy",
      treatments: ["No treatment needed. Continue regular monitoring."],
      preventionTips: ["Rotate crops annually", "Use certified disease-free seeds", "Monitor regularly for early signs"],
    },
    {
      disease: "Fungal Leaf Spot",
      weight: 25,
      severity: "mild",
      treatments: ["Apply broad-spectrum fungicide (mancozeb or chlorothalonil)", "Remove infected leaves", "Improve air circulation"],
      preventionTips: ["Avoid overhead irrigation", "Practice crop rotation", "Use certified seeds", "Monitor weekly"],
    },
    {
      disease: "Bacterial Leaf Blight",
      weight: 25,
      severity: "moderate",
      treatments: ["Apply copper-based bactericide spray", "Remove infected plant material", "Avoid working in wet field conditions"],
      preventionTips: ["Use disease-resistant varieties", "Practice field sanitation", "Use clean certified seed", "Avoid mechanical injury"],
    },
    {
      disease: "Root Rot Complex",
      weight: 20,
      severity: "severe",
      treatments: ["Improve soil drainage urgently", "Apply systemic fungicide (metalaxyl)", "Reduce irrigation frequency"],
      preventionTips: ["Plant in well-drained soils", "Avoid overwatering", "Practice crop rotation with cereals", "Treat seeds with fungicide before planting"],
    },
  ],
};

function selectDisease(cropType: string): DiseaseEntry {
  const key = cropType.toLowerCase();
  const diseases = DISEASE_DATABASE[key] ?? DISEASE_DATABASE["default"]!;
  const totalWeight = diseases.reduce((sum, d) => sum + d.weight, 0);
  let random = Math.random() * totalWeight;
  for (const disease of diseases) {
    random -= disease.weight;
    if (random <= 0) return disease;
  }
  return diseases[0]!;
}

function formatRecord(record: typeof cropHealthRecordsTable.$inferSelect) {
  return {
    id: record.id,
    userId: record.userId,
    farmId: record.farmId,
    cropType: record.cropType,
    disease: record.disease,
    confidence: record.confidence,
    severity: record.severity,
    treatments: record.treatments as string[],
    preventionTips: record.preventionTips as string[],
    imageUrl: record.imageUrl,
    createdAt: record.createdAt.toISOString(),
  };
}

router.post("/crop-health/analyze", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const { cropType, farmId } = req.body;
  if (!cropType) {
    res.status(400).json({ error: "ValidationError", message: "cropType is required" });
    return;
  }

  const selected = selectDisease(cropType);
  const confidence = 0.65 + Math.random() * 0.30;

  const [record] = await db.insert(cropHealthRecordsTable).values({
    userId,
    farmId: farmId ?? null,
    cropType,
    disease: selected.disease,
    confidence,
    severity: selected.severity,
    treatments: selected.treatments,
    preventionTips: selected.preventionTips,
    imageUrl: null,
  }).returning();

  res.json({
    disease: selected.disease,
    confidence,
    severity: selected.severity,
    treatments: selected.treatments,
    preventionTips: selected.preventionTips,
    recordId: record.id,
  });
});

router.get("/crop-health/history", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const farmId = req.query["farmId"] ? parseInt(req.query["farmId"] as string) : undefined;
  const limit = req.query["limit"] ? parseInt(req.query["limit"] as string) : 20;

  let query = db.select().from(cropHealthRecordsTable)
    .where(eq(cropHealthRecordsTable.userId, userId))
    .orderBy(desc(cropHealthRecordsTable.createdAt))
    .limit(limit);

  if (farmId) {
    query = db.select().from(cropHealthRecordsTable)
      .where(and(eq(cropHealthRecordsTable.userId, userId), eq(cropHealthRecordsTable.farmId, farmId)))
      .orderBy(desc(cropHealthRecordsTable.createdAt))
      .limit(limit);
  }

  const records = await query;
  res.json(records.map(formatRecord));
});

router.get("/crop-health/history/:recordId", authenticate, async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const recordId = Number.parseInt(String(req.params["recordId"]), 10);
  const [record] = await db.select().from(cropHealthRecordsTable)
    .where(and(eq(cropHealthRecordsTable.id, recordId), eq(cropHealthRecordsTable.userId, userId)))
    .limit(1);

  if (!record) {
    res.status(404).json({ error: "NotFound", message: "Record not found" });
    return;
  }
  res.json(formatRecord(record));
});

export default router;
