import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { holdersTable } from "./holders";

export const linesTable = pgTable("lines", {
  id: serial("id").primaryKey(),
  phoneNumber: text("phone_number").notNull().unique(),
  iccid: text("iccid").notNull().unique(),
  simType: text("sim_type", { enum: ["SIM", "eSIM"] }).notNull().default("SIM"),
  carrier: text("carrier").notNull(),
  status: text("status", { enum: ["vago", "em_utilizacao"] }).notNull().default("vago"),
  holderId: integer("holder_id").references(() => holdersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertLineSchema = createInsertSchema(linesTable).omit({ id: true, createdAt: true });
export type InsertLine = z.infer<typeof insertLineSchema>;
export type Line = typeof linesTable.$inferSelect;
