import { pgTable, serial, integer, text, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { farmsTable } from "./farms";

export const satelliteDataTable = pgTable("satellite_data", {
  id: serial("id").primaryKey(),
  farmId: integer("farm_id")
    .notNull()
    .references(() => farmsTable.id),
  ndviIndex: real("ndvi_index").notNull(),
  ndviCategory: text("ndvi_category").notNull(),
  cloudCoverage: real("cloud_coverage").notNull(),
  imageUrl: text("image_url"),
  capturedAt: timestamp("captured_at").notNull().defaultNow(),
  analysis: text("analysis").notNull(),
});

export const insertSatelliteDataSchema = createInsertSchema(satelliteDataTable).omit({
  id: true,
});
export type InsertSatelliteData = z.infer<typeof insertSatelliteDataSchema>;
export type SatelliteData = typeof satelliteDataTable.$inferSelect;
