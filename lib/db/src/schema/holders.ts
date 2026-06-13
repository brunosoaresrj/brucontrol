import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const holdersTable = pgTable("holders", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category", { enum: ["Executivo", "Diretor", "Padrao"] }).notNull().default("Padrao"),
  cargo: text("cargo"),
  email: text("email"),
  area: text("area"),
  celular: text("celular"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertHolderSchema = createInsertSchema(holdersTable).omit({ id: true, createdAt: true });
export type InsertHolder = z.infer<typeof insertHolderSchema>;
export type Holder = typeof holdersTable.$inferSelect;
