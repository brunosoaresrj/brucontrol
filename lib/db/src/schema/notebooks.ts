import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { holdersTable } from "./holders";

export const notebooksTable = pgTable("notebooks", {
  id: serial("id").primaryKey(),
  brand: text("brand").notNull(),
  model: text("model").notNull(),
  serialNumber: text("serial_number").notNull().unique(),
  patrimony: text("patrimony").notNull().unique(),
  status: text("status", { enum: ["em_estoque", "em_uso", "danificado"] }).notNull().default("em_estoque"),
  deliveryDate: text("delivery_date"),
  holderId: integer("holder_id").references(() => holdersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertNotebookSchema = createInsertSchema(notebooksTable).omit({ id: true, createdAt: true });
export type InsertNotebook = z.infer<typeof insertNotebookSchema>;
export type Notebook = typeof notebooksTable.$inferSelect;
