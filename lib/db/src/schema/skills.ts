import { pgTable, text, serial, integer, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const skillsTable = pgTable("skills", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  currentLevel: integer("current_level").notNull().default(0),
  targetLevel: integer("target_level").notNull().default(100),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSkillSchema = createInsertSchema(skillsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSkill = z.infer<typeof insertSkillSchema>;
export type Skill = typeof skillsTable.$inferSelect;

export const skillLogsTable = pgTable("skill_logs", {
  id: serial("id").primaryKey(),
  skillId: integer("skill_id").notNull().references(() => skillsTable.id, { onDelete: "cascade" }),
  progressDelta: integer("progress_delta").notNull(),
  notes: text("notes"),
  hoursSpent: real("hours_spent"),
  logDate: timestamp("log_date", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSkillLogSchema = createInsertSchema(skillLogsTable).omit({ id: true, createdAt: true });
export type InsertSkillLog = z.infer<typeof insertSkillLogSchema>;
export type SkillLog = typeof skillLogsTable.$inferSelect;
