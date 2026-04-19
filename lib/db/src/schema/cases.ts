import { pgTable, text, serial, integer, pgEnum, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const caseStatusEnum = pgEnum("case_status", [
  "new",
  "interested",
  "not_interested",
  "not_picking",
  "converted",
  "not_converted",
]);

export const casesTable = pgTable("cases", {
  id: serial("id").primaryKey(),
  clientName: text("client_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  notes: text("notes"),
  status: caseStatusEnum("status").notNull().default("new"),
  assignedTo: integer("assigned_to").references(() => usersTable.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const followUpsTable = pgTable("follow_ups", {
  id: serial("id").primaryKey(),
  caseId: integer("case_id")
    .notNull()
    .references(() => casesTable.id, { onDelete: "cascade" }),
  followUpDate: text("follow_up_date").notNull(),
  remarks: text("remarks").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCaseSchema = createInsertSchema(casesTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertFollowUpSchema = createInsertSchema(followUpsTable).omit({ id: true, createdAt: true });

export type InsertCase = z.infer<typeof insertCaseSchema>;
export type Case = typeof casesTable.$inferSelect;
export type FollowUp = typeof followUpsTable.$inferSelect;
