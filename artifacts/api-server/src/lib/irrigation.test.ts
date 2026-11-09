import assert from "node:assert/strict";
import test from "node:test";
import { computeIrrigation, type IrrigationConditions } from "./irrigation.js";

// Representative simulated sensor readings keep these tests independent of
// physical devices, a database, and any external broker.
const simulatedHotDryReading: IrrigationConditions = {
  temperature: 40,
  humidity: 25,
  soilType: "sandy",
  cropType: "sorghum",
  cropGrowthStage: "flowering",
  lastIrrigatedHoursAgo: 6,
};

test("hot, dry sandy-field readings produce localized high-demand guidance", () => {
  const recommendation = computeIrrigation(simulatedHotDryReading);

  assert.equal(recommendation.waterAmountLitersPerHectare, 102);
  assert.equal(recommendation.shouldIrrigateNow, false);
  assert.equal(recommendation.nextIrrigationHours, 6);
  assert.match(recommendation.reasoning, /high temperature/);
  assert.match(recommendation.reasoning, /low humidity/);
  assert.match(recommendation.reasoning, /sandy soil/);
  assert.equal(recommendation.schedule[0]?.timeOfDay, "06:00 AM");
  assert.equal(recommendation.schedule.length, 7);
  assert.equal(recommendation.tips.length, 4);
});

test("sandy soil triggers irrigation after its 12-hour interval", () => {
  const recommendation = computeIrrigation({
    ...simulatedHotDryReading,
    lastIrrigatedHoursAgo: 12,
  });

  assert.equal(recommendation.shouldIrrigateNow, true);
  assert.equal(recommendation.nextIrrigationHours, 0);
});

test("clay soil retains a longer interval and flowering-stage demand is explained", () => {
  const recommendation = computeIrrigation({
    temperature: 25,
    humidity: 60,
    soilType: "clay",
    cropType: "wheat",
    cropGrowthStage: "seedling",
    lastIrrigatedHoursAgo: 47,
  });

  assert.equal(recommendation.waterAmountLitersPerHectare, 16);
  assert.equal(recommendation.shouldIrrigateNow, false);
  assert.equal(recommendation.nextIrrigationHours, 1);
  assert.match(recommendation.reasoning, /clay soil retains water/);

  const floweringRecommendation = computeIrrigation({
    temperature: 25,
    humidity: 60,
    soilType: "clay",
    cropType: "wheat",
    cropGrowthStage: "flowering",
  });
  assert.match(floweringRecommendation.reasoning, /critical growth stage/);
});

test("unknown crop and soil labels use documented default factors", () => {
  const recommendation = computeIrrigation({
    temperature: 25,
    humidity: 55,
    soilType: "unknown-soil",
    cropType: "unknown-crop",
    cropGrowthStage: "unknown-stage",
  });

  assert.equal(recommendation.waterAmountLitersPerHectare, 38);
  assert.equal(recommendation.shouldIrrigateNow, true);
  assert.equal(recommendation.nextIrrigationHours, 0);
});
