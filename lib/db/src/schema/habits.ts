import { pgTable, text, serial, integer, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const habitEntriesTable = pgTable("habit_entries", {
  id: serial("id").primaryKey(),
  date: timestamp("date", { withTimezone: true }).notNull(),
  codingHours: real("coding_hours").notNull().default(0),
  problemsSolved: integer("problems_solved").notNull().default(0),
  resumeApplications: integer("resume_applications").notNull().default(0),
  mockInterviews: integer("mock_interviews").notNull().default(0),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertHabitEntrySchema = createInsertSchema(habitEntriesTable).omit({ id: true, createdAt: true });
export type InsertHabitEntry = z.infer<typeof insertHabitEntrySchema>;
export type HabitEntry = typeof habitEntriesTable.$inferSelect;
