import { pgTable, serial, integer, text, real, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { farmsTable } from "./farms";

export const cropHealthRecordsTable = pgTable("crop_health_records", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id),
  farmId: integer("farm_id").references(() => farmsTable.id),
  cropType: text("crop_type").notNull(),
  disease: text("disease").notNull(),
  confidence: real("confidence").notNull(),
  severity: text("severity").notNull(),
  treatments: json("treatments").notNull().$type<string[]>(),
  preventionTips: json("prevention_tips").notNull().$type<string[]>(),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCropHealthRecordSchema = createInsertSchema(cropHealthRecordsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertCropHealthRecord = z.infer<typeof insertCropHealthRecordSchema>;
export type CropHealthRecord = typeof cropHealthRecordsTable.$inferSelect;
