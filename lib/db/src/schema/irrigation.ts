import { pgTable, serial, integer, text, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { farmsTable } from "./farms";

export const irrigationLogsTable = pgTable("irrigation_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id),
  farmId: integer("farm_id").references(() => farmsTable.id),
  temperature: real("temperature").notNull(),
  humidity: real("humidity").notNull(),
  soilType: text("soil_type").notNull(),
  cropType: text("crop_type").notNull(),
  cropGrowthStage: text("crop_growth_stage").notNull(),
  shouldIrrigateNow: boolean("should_irrigate_now").notNull(),
  nextIrrigationHours: real("next_irrigation_hours").notNull(),
  waterAmountLitersPerHectare: real("water_amount_liters_per_hectare").notNull(),
  reasoning: text("reasoning").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertIrrigationLogSchema = createInsertSchema(irrigationLogsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertIrrigationLog = z.infer<typeof insertIrrigationLogSchema>;
export type IrrigationLog = typeof irrigationLogsTable.$inferSelect;
