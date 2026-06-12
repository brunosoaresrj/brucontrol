import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { holdersTable } from "./holders";
import { linesTable } from "./lines";

export const devicesTable = pgTable("devices", {
  id: serial("id").primaryKey(),
  type: text("type", { enum: ["smartphone", "tablet"] }).notNull(),
  brand: text("brand").notNull(),
  model: text("model").notNull(),
  capacity: text("capacity").notNull(),
  serialNumber: text("serial_number").notNull().unique(),
  status: text("status", { enum: ["em_estoque", "em_uso", "danificado"] }).notNull().default("em_estoque"),
  holderId: integer("holder_id").references(() => holdersTable.id, { onDelete: "set null" }),
  lineId: integer("line_id").references(() => linesTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDeviceSchema = createInsertSchema(devicesTable).omit({ id: true, createdAt: true });
export type InsertDevice = z.infer<typeof insertDeviceSchema>;
export type Device = typeof devicesTable.$inferSelect;
