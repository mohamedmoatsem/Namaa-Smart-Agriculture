export interface IrrigationScheduleEntry {
  day: string;
  timeOfDay: string;
  durationMinutes: number;
}

export interface IrrigationResult {
  shouldIrrigateNow: boolean;
  nextIrrigationHours: number;
  waterAmountLitersPerHectare: number;
  schedule: IrrigationScheduleEntry[];
  reasoning: string;
  tips: string[];
}

export interface IrrigationConditions {
  temperature: number;
  humidity: number;
  soilType: string;
  cropType: string;
  cropGrowthStage: string;
  lastIrrigatedHoursAgo?: number;
}

const SOIL_DRAINAGE: Record<string, number> = {
  sandy: 1.4,
  loamy: 1.0,
  clay: 0.7,
  silty: 0.9,
  peaty: 0.8,
  chalky: 1.2,
};

const CROP_BASE_WATER: Record<string, number> = {
  wheat: 4000,
  sorghum: 3500,
  sesame: 3000,
  cotton: 5000,
  maize: 4500,
  default: 4000,
};

const GROWTH_STAGE_MULTIPLIER: Record<string, number> = {
  seedling: 0.6,
  vegetative: 0.8,
  flowering: 1.2,
  fruiting: 1.3,
  harvest: 0.5,
};

const DAYS = ["Today", "Tomorrow", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7"];

export function computeIrrigation({
  temperature,
  humidity,
  soilType,
  cropType,
  cropGrowthStage,
  lastIrrigatedHoursAgo,
}: IrrigationConditions): IrrigationResult {
  const drainageFactor = SOIL_DRAINAGE[soilType] ?? 1.0;
  const baseWater = CROP_BASE_WATER[cropType.toLowerCase()] ?? CROP_BASE_WATER["default"]!;
  const stageFactor = GROWTH_STAGE_MULTIPLIER[cropGrowthStage] ?? 1.0;

  const tempFactor = temperature > 35 ? 1.3 : temperature > 28 ? 1.1 : temperature > 20 ? 1.0 : 0.85;
  const humidityFactor = humidity < 30 ? 1.2 : humidity < 50 ? 1.0 : humidity < 70 ? 0.85 : 0.7;

  const dailyWater = (baseWater / 90) * drainageFactor * tempFactor * humidityFactor * stageFactor;
  const waterAmountLitersPerHectare = Math.round(dailyWater);

  let intervalHours = 24;
  if (soilType === "sandy") intervalHours = 12;
  else if (soilType === "clay") intervalHours = 48;
  else if (temperature > 35) intervalHours = 18;

  const hoursElapsed = lastIrrigatedHoursAgo ?? intervalHours + 1;
  const shouldIrrigateNow = hoursElapsed >= intervalHours;
  const nextIrrigationHours = shouldIrrigateNow ? 0 : intervalHours - hoursElapsed;

  const timeOfDay = temperature > 30 ? "06:00 AM" : "07:00 AM";
  const durationMinutes = Math.round((dailyWater / 1000) * 60);

  const schedule: IrrigationScheduleEntry[] = [];
  let hoursSinceIrrigation = shouldIrrigateNow ? 0 : nextIrrigationHours;
  for (let i = 0; i < 7; i++) {
    if (hoursSinceIrrigation <= intervalHours) {
      schedule.push({ day: DAYS[i]!, timeOfDay, durationMinutes });
      hoursSinceIrrigation = intervalHours;
    }
    hoursSinceIrrigation -= 24;
    if (hoursSinceIrrigation < 0) hoursSinceIrrigation += intervalHours;
  }

  const reasonParts: string[] = [];
  if (temperature > 35) reasonParts.push("high temperature increases evapotranspiration");
  if (humidity < 40) reasonParts.push("low humidity increases water demand");
  if (soilType === "sandy") reasonParts.push("sandy soil drains quickly requiring more frequent watering");
  if (soilType === "clay") reasonParts.push("clay soil retains water longer reducing irrigation frequency");
  if (["flowering", "fruiting"].includes(cropGrowthStage)) reasonParts.push("critical growth stage requires adequate moisture");

  const reasoning = reasonParts.length > 0
    ? `Recommendation based on: ${reasonParts.join(", ")}.`
    : `Standard irrigation schedule for ${cropType} in ${soilType} soil at ${cropGrowthStage} stage.`;

  const tips: string[] = [
    "Irrigate in the early morning to minimize evaporation losses",
    "Check soil moisture at 10cm depth before irrigating",
    `${soilType === "sandy" ? "Consider mulching to reduce water loss in sandy soil" : "Ensure furrows are level for uniform water distribution"}`,
    `Current conditions suggest ${Math.round(waterAmountLitersPerHectare / 1000 * 10) / 10} cubic meters per hectare per irrigation`,
  ];

  return { shouldIrrigateNow, nextIrrigationHours, waterAmountLitersPerHectare, schedule, reasoning, tips };
}
