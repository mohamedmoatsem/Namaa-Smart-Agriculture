/**
 * seed.ts — Namaa (نماء) demo data seed
 *
 * Creates one demo user + realistic Sudanese farming data:
 *   - 4 farms across Sudan (Gezira, Khartoum, Kassala, Gedaref)
 *   - 45 irrigation logs over the past 45 days
 *   - 18 crop-health records (mix of healthy / mild / moderate / severe)
 *   - 12 satellite NDVI snapshots
 *
 * Usage:
 *   pnpm --filter @workspace/api-server run seed
 *
 * Safe to re-run — skips records that already exist for the demo user.
 */

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import {
  db,
  usersTable,
  farmsTable,
  irrigationLogsTable,
  cropHealthRecordsTable,
  satelliteDataTable,
} from "@workspace/db";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(Math.floor(Math.random() * 12) + 6, Math.floor(Math.random() * 60), 0, 0);
  return d;
}

function rand(min: number, max: number, decimals = 1): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

// ─── Constants ────────────────────────────────────────────────────────────────

const DEMO_EMAIL = "mhmed@namaa.sd";
const DEMO_PASSWORD = "Demo1234";

const FARM_DEFS = [
  {
    name: "مزرعة الجزيرة الخضراء",
    location: "الجزيرة، السودان",
    areaHectares: "24.5",
    soilType: "clay",
    cropType: "سورغم",
    notes: "مزرعة سقي على ضفاف النيل الأزرق",
  },
  {
    name: "أرض النيل المبارك",
    location: "الخرطوم بحري، السودان",
    areaHectares: "12.0",
    soilType: "loamy",
    cropType: "قمح",
    notes: "منطقة الخرطوم بحري — تربة طينية رملية خصبة",
  },
  {
    name: "حقل كسلا للسمسم",
    location: "كسلا، السودان",
    areaHectares: "35.8",
    soilType: "sandy",
    cropType: "سمسم",
    notes: "منطقة جبال كسلا — موسم مطري جيد",
  },
  {
    name: "مزرعة القضارف — القطن",
    location: "القضارف، السودان",
    areaHectares: "50.0",
    soilType: "clay",
    cropType: "قطن",
    notes: "منطقة القضارف الأكثر خصوبة لزراعة القطن",
  },
];

type Severity = "healthy" | "mild" | "moderate" | "severe";

const HEALTH_SCENARIOS: Array<{
  disease: string;
  confidence: number;
  severity: Severity;
  treatments: string[];
  preventionTips: string[];
}> = [
  {
    disease: "صحي — لا أمراض",
    confidence: 0.97,
    severity: "healthy",
    treatments: ["استمر في الجدول الحالي للري", "حافظ على التسميد المنتظم"],
    preventionTips: [
      "راقب النبات أسبوعياً",
      "تأكد من صرف المياه الزائدة",
      "حافظ على المسافة الكافية بين النباتات",
    ],
  },
  {
    disease: "صداء أوراق القمح (Leaf Rust)",
    confidence: 0.89,
    severity: "mild",
    treatments: [
      "رش مبيد فطري Propiconazole بمعدل 250 مل/هكتار",
      "تقليل الرطوبة حول النباتات",
    ],
    preventionTips: [
      "استخدم أصناف مقاومة للصداء",
      "تجنب الري المفرط",
      "دوّر المحاصيل كل موسم",
    ],
  },
  {
    disease: "لفحة الفيوزاريوم (Fusarium Blight)",
    confidence: 0.82,
    severity: "moderate",
    treatments: [
      "رش Carbendazim بمعدل 500 جم/هكتار",
      "أزل الأوراق المصابة فوراً",
      "خفف كثافة الزراعة",
    ],
    preventionTips: [
      "عقّم البذور قبل الزراعة",
      "تجنب الحقول ذات التربة المتشبعة بالمياه",
      "ابدأ العلاج مبكراً عند ظهور البقع",
    ],
  },
  {
    disease: "صحي — نمو ممتاز",
    confidence: 0.95,
    severity: "healthy",
    treatments: ["الحالة جيدة، لا يلزم تدخل"],
    preventionTips: ["واصل برنامج التسميد", "راقب الحشرات في أوقات الحرارة"],
  },
  {
    disease: "حشرة المن (Aphid Infestation)",
    confidence: 0.91,
    severity: "mild",
    treatments: [
      "رش مبيد Imidacloprid بمعدل 200 مل/هكتار",
      "استخدم رش الصابون الحيوي كبديل طبيعي",
    ],
    preventionTips: [
      "تشجيع الحشرات المفيدة (أبو العيد)",
      "راقب الأوراق السفلية أسبوعياً",
      "تجنب الإفراط في التسميد النيتروجيني",
    ],
  },
  {
    disease: "تعفن الجذور (Root Rot)",
    confidence: 0.78,
    severity: "severe",
    treatments: [
      "اقتلع النباتات المصابة فوراً وأحرقها",
      "عالج التربة بـ Metalaxyl",
      "أوقف الري لأسبوعين",
      "استشر مهندساً زراعياً فوراً",
    ],
    preventionTips: [
      "حسّن نظام صرف التربة",
      "استخدم بذوراً مقاومة للأمراض الجذرية",
      "لا تزرع نفس المحصول في الموسم القادم",
    ],
  },
  {
    disease: "بياض دقيقي (Powdery Mildew)",
    confidence: 0.86,
    severity: "mild",
    treatments: [
      "رش كبريت 80% بمعدل 2 كجم/هكتار",
      "تحسين التهوية بين النباتات",
    ],
    preventionTips: [
      "تجنب الري الرذاذي على الأوراق",
      "قلّل الرطوبة النسبية داخل الحقل",
    ],
  },
  {
    disease: "صحي — نضوج جيد",
    confidence: 0.98,
    severity: "healthy",
    treatments: ["النبات بصحة ممتازة — استعد للحصاد"],
    preventionTips: [
      "جهّز معدات الحصاد مسبقاً",
      "لا توقف الري فجأة قبل الحصاد",
    ],
  },
  {
    disease: "تبقع بكتيري (Bacterial Leaf Spot)",
    confidence: 0.83,
    severity: "moderate",
    treatments: [
      "رش مضاد حيوي نباتي (Copper Hydroxide)",
      "أزل الأوراق المبقعة",
      "تجنب العمل بالحقل وقت الندى",
    ],
    preventionTips: [
      "استخدم بذوراً معقمة",
      "تجنب الإصابات الميكانيكية للنبات",
      "دوّر المحاصيل",
    ],
  },
  {
    disease: "صحي — بداية الموسم",
    confidence: 0.96,
    severity: "healthy",
    treatments: ["ابدأ برنامج التسميد الأساسي"],
    preventionTips: [
      "راقب درجات الحرارة الليلية",
      "اضمن توفر الماء الكافي في مرحلة الإنبات",
    ],
  },
  {
    disease: "آفة الدودة الحارسة (Fall Armyworm)",
    confidence: 0.88,
    severity: "moderate",
    treatments: [
      "رش Emamectin Benzoate بمعدل 200 مل/هكتار",
      "فخاخ الفرمون لمراقبة الانتشار",
      "مسح ليلي للحقل يومياً",
    ],
    preventionTips: [
      "زراعة مبكرة قبل ذروة التفريخ",
      "تعزيز الأعداء الطبيعيين",
      "تجنب زراعة الذرة بعد الذرة",
    ],
  },
  {
    disease: "إجهاد حراري (Heat Stress)",
    confidence: 0.93,
    severity: "mild",
    treatments: [
      "زيادة تكرار الري في ساعات الصباح الباكر",
      "إضافة تسميد بوتاسي لتعزيز المقاومة",
    ],
    preventionTips: [
      "اختر أصنافاً متحملة للحرارة",
      "استخدم مهاد العضوي (Mulching) للحفاظ على رطوبة التربة",
    ],
  },
];

// ─── Main ─────────────────────────────────────────────────────────────────────

async function seed() {
  console.log("\n🌱 Namaa (نماء) — بدء تهيئة البيانات التجريبية...\n");

  // ── 1. Demo user ────────────────────────────────────────────────────────────
  const existingUser = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, DEMO_EMAIL))
    .limit(1);

  let userId: number;

  if (existingUser.length > 0) {
    userId = existingUser[0].id;
    console.log(`✅ المستخدم التجريبي موجود بالفعل — ID: ${userId}`);
  } else {
    const hash = await bcrypt.hash(DEMO_PASSWORD, 12);
    const [user] = await db
      .insert(usersTable)
      .values({
        name: "أحمد محمد علي",
        email: DEMO_EMAIL,
        passwordHash: hash,
        phone: "+249912345678",
        location: "الخرطوم، السودان",
        subscriptionTier: "premium",
      })
      .returning({ id: usersTable.id });
    userId = user.id;
    console.log(`✅ تم إنشاء المستخدم التجريبي`);
    console.log(`   📧 البريد       : ${DEMO_EMAIL}`);
    console.log(`   🔑 كلمة المرور  : ${DEMO_PASSWORD}`);
    console.log(`   ⭐ الاشتراك     : Premium\n`);
  }

  // ── 2. Farms ────────────────────────────────────────────────────────────────
  const existingFarms = await db
    .select({ id: farmsTable.id })
    .from(farmsTable)
    .where(eq(farmsTable.userId, userId));

  let farmIds: number[];

  if (existingFarms.length >= FARM_DEFS.length) {
    farmIds = existingFarms.map((f) => f.id);
    console.log(`✅ المزارع موجودة بالفعل — ${farmIds.length} مزارع`);
  } else {
    const toInsert = FARM_DEFS.slice(existingFarms.length);
    const inserted = await db
      .insert(farmsTable)
      .values(toInsert.map((f) => ({ ...f, userId })))
      .returning({ id: farmsTable.id });
    farmIds = [...existingFarms.map((f) => f.id), ...inserted.map((f) => f.id)];
    console.log(`✅ تم إنشاء ${inserted.length} مزارع جديدة:`);
    toInsert.forEach((f, i) =>
      console.log(`   [${inserted[i].id}] ${f.name} — ${f.location}`)
    );
  }

  console.log();

  // ── 3. Irrigation logs (45 days of realistic Sudan weather) ─────────────────
  const existingIrr = await db
    .select({ id: irrigationLogsTable.id })
    .from(irrigationLogsTable)
    .where(eq(irrigationLogsTable.userId, userId));

  if (existingIrr.length > 0) {
    console.log(`✅ سجلات الري موجودة — ${existingIrr.length} سجل`);
  } else {
    const SOIL_TYPES = ["clay", "loamy", "sandy", "clay"] as const;
    const CROP_TYPES = ["سورغم", "قمح", "سمسم", "قطن"];
    const STAGES = ["seedling", "vegetative", "vegetative", "flowering", "flowering", "fruiting", "harvest"] as const;

    const irrRows = [];
    for (let day = 44; day >= 0; day--) {
      const farmIdx = day % farmIds.length;

      // Sudan climate: scorching summer (day 0-29) vs milder season (day 30-44)
      const isSummer = day < 30;
      const temperature = isSummer ? rand(36, 44) : rand(27, 36);
      const humidity = isSummer ? rand(8, 22) : rand(18, 45);

      // Irrigation urgency logic
      const shouldIrrigateNow = temperature > 39 || humidity < 15;
      const nextIrrigationHours = shouldIrrigateNow ? rand(4, 16) : rand(20, 68);
      const waterAmount = rand(250, 680, 0);
      const stageIdx = Math.min(Math.floor((44 - day) / 7), STAGES.length - 1);

      irrRows.push({
        userId,
        farmId: farmIds[farmIdx],
        temperature,
        humidity,
        soilType: SOIL_TYPES[farmIdx],
        cropType: CROP_TYPES[farmIdx],
        cropGrowthStage: STAGES[stageIdx],
        shouldIrrigateNow,
        nextIrrigationHours,
        waterAmountLitersPerHectare: waterAmount,
        reasoning: shouldIrrigateNow
          ? `درجة الحرارة ${temperature}°م مع رطوبة ${humidity}% — إجهاد مائي وشيك، يُوصى بالري الفوري`
          : `الظروف مناسبة حالياً. الري القادم بعد ${Math.round(nextIrrigationHours)} ساعة عند درجة ${temperature}°م`,
        createdAt: daysAgo(day),
      });
    }

    await db.insert(irrigationLogsTable).values(irrRows);

    const irrigated = irrRows.filter((r) => r.shouldIrrigateNow).length;
    const avgTemp = (irrRows.reduce((s, r) => s + r.temperature, 0) / irrRows.length).toFixed(1);
    console.log(`✅ تم إنشاء ${irrRows.length} سجل ري (آخر 45 يوم)`);
    console.log(`   💧 يحتاج ري فوري : ${irrigated} يوم`);
    console.log(`   🌡️  متوسط الحرارة : ${avgTemp}°م`);
  }

  // ── 4. Crop health records ───────────────────────────────────────────────────
  const existingHealth = await db
    .select({ id: cropHealthRecordsTable.id })
    .from(cropHealthRecordsTable)
    .where(eq(cropHealthRecordsTable.userId, userId));

  if (existingHealth.length > 0) {
    console.log(`✅ سجلات صحة المحاصيل موجودة — ${existingHealth.length} سجل`);
  } else {
    const CROP_NAMES = ["قمح", "سورغم", "سمسم", "قطن", "فول سوداني", "ذرة"];

    const healthRows = HEALTH_SCENARIOS.map((sc, i) => ({
      userId,
      farmId: farmIds[i % farmIds.length],
      cropType: CROP_NAMES[i % CROP_NAMES.length],
      disease: sc.disease,
      confidence: sc.confidence,
      severity: sc.severity,
      treatments: sc.treatments,
      preventionTips: sc.preventionTips,
      imageUrl: null,
      createdAt: daysAgo(Math.floor(i * 3.5)),
    }));

    await db.insert(cropHealthRecordsTable).values(healthRows);

    const bySev = { healthy: 0, mild: 0, moderate: 0, severe: 0 };
    healthRows.forEach((r) => bySev[r.severity as Severity]++);
    console.log(`✅ تم إنشاء ${healthRows.length} سجل فحص صحة محاصيل`);
    console.log(
      `   🟢 سليم: ${bySev.healthy}  🟡 خفيف: ${bySev.mild}  🟠 متوسط: ${bySev.moderate}  🔴 حاد: ${bySev.severe}`
    );
  }

  // ── 5. Satellite NDVI snapshots ──────────────────────────────────────────────
  const existingSat = await db
    .select({ id: satelliteDataTable.id })
    .from(satelliteDataTable)
    .where(eq(satelliteDataTable.farmId, farmIds[0]));

  if (existingSat.length > 0) {
    console.log(`✅ بيانات الأقمار الصناعية موجودة — ${existingSat.length}+ سجل`);
  } else {
    const satRows = [];

    // 3 snapshots per farm spread over last 30 days
    for (const farmId of farmIds) {
      for (let snap = 0; snap < 3; snap++) {
        const ndvi = rand(0.12, 0.85, 3);

        let ndviCategory: string;
        let analysis: string;
        if (ndvi >= 0.65) {
          ndviCategory = "Excellent";
          analysis = "الغطاء النباتي ممتاز — المحصول في أفضل حالاته. استمر في الإدارة الحالية.";
        } else if (ndvi >= 0.45) {
          ndviCategory = "Good";
          analysis = "الغطاء النباتي جيد — النمو طبيعي ومنتظم. راقب الري والتسميد.";
        } else if (ndvi >= 0.28) {
          ndviCategory = "Moderate";
          analysis = "الغطاء النباتي متوسط — تحقق من إجهاد المياه أو نقص العناصر الغذائية.";
        } else {
          ndviCategory = "Poor";
          analysis = "الغطاء النباتي ضعيف — يُنصح بفحص ميداني عاجل وتدخل زراعي فوري.";
        }

        satRows.push({
          farmId,
          ndviIndex: ndvi,
          ndviCategory,
          cloudCoverage: rand(0, 30, 1),
          imageUrl: null,
          capturedAt: daysAgo(snap * 10),
          analysis,
        });
      }
    }

    await db.insert(satelliteDataTable).values(satRows);
    console.log(`✅ تم إنشاء ${satRows.length} لقطة أقمار صناعية NDVI`);
    const avgNdvi = (satRows.reduce((s, r) => s + r.ndviIndex, 0) / satRows.length).toFixed(2);
    console.log(`   📡 متوسط NDVI : ${avgNdvi}`);
  }

  // ── Summary ──────────────────────────────────────────────────────────────────
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🎉  البيانات التجريبية جاهزة للاختبار!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`  📧 البريد      : ${DEMO_EMAIL}`);
  console.log(`  🔑 كلمة المرور : ${DEMO_PASSWORD}`);
  console.log(`  🌾 المزارع     : ${farmIds.length}`);
  console.log(`  💧 سجلات الري  : 45 يوم`);
  console.log(`  🔬 فحص المحاصيل: ${HEALTH_SCENARIOS.length} سجل`);
  console.log(`  📡 صور أقمار   : ${farmIds.length * 3} لقطة`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  process.exit(0);
}

seed().catch((err) => {
  console.error("\n❌ فشل السكريبت:", err);
  process.exit(1);
});
