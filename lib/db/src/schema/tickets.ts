import { pgTable, serial, text, timestamp, integer, boolean } from "drizzle-orm/pg-core";

export const ticketsTable = pgTable("tickets", {
  id: serial("id").primaryKey(),
  holderId: integer("holder_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: text("status", { enum: ["aberto", "em_andamento", "resolvido", "fechado"] }).notNull().default("aberto"),
  equipmentType: text("equipment_type"),
  equipmentId: integer("equipment_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const ticketPhotosTable = pgTable("ticket_photos", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").notNull(),
  filePath: text("file_path").notNull(),
  originalName: text("original_name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const ticketMessagesTable = pgTable("ticket_messages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").notNull(),
  fromSupport: boolean("from_support").notNull().default(false),
  senderName: text("sender_name").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Ticket = typeof ticketsTable.$inferSelect;
export type TicketPhoto = typeof ticketPhotosTable.$inferSelect;
export type TicketMessage = typeof ticketMessagesTable.$inferSelect;
