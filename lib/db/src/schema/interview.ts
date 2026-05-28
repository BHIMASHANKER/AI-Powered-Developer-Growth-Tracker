import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const interviewFeedbackTable = pgTable("interview_feedback", {
  id: serial("id").primaryKey(),
  company: text("company"),
  role: text("role"),
  feedbackText: text("feedback_text").notNull(),
  outcome: text("outcome"),
  interviewDate: timestamp("interview_date", { withTimezone: true }).notNull(),
  detectedWeaknesses: text("detected_weaknesses"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertInterviewFeedbackSchema = createInsertSchema(interviewFeedbackTable).omit({ id: true, createdAt: true, detectedWeaknesses: true });
export type InsertInterviewFeedback = z.infer<typeof insertInterviewFeedbackSchema>;
export type InterviewFeedback = typeof interviewFeedbackTable.$inferSelect;
