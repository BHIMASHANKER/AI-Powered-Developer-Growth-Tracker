import { pgTable, text, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const githubProfileTable = pgTable("github_profile", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  totalCommits: integer("total_commits").notNull().default(0),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  weeklyCommits: integer("weekly_commits").notNull().default(0),
  reposUpdated: integer("repos_updated").notNull().default(0),
  weeklyGrowth: real("weekly_growth").notNull().default(0),
  lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertGithubProfileSchema = createInsertSchema(githubProfileTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertGithubProfile = z.infer<typeof insertGithubProfileSchema>;
export type GithubProfile = typeof githubProfileTable.$inferSelect;
