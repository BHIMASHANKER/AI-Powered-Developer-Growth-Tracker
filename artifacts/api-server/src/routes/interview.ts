import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, interviewFeedbackTable } from "@workspace/db";
import {
  DeleteInterviewFeedbackParams,
  CreateInterviewFeedbackBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

// Weakness keyword map: topic -> keywords to look for in feedback
const WEAKNESS_PATTERNS: { topic: string; keywords: string[] }[] = [
  { topic: "Spring Security", keywords: ["spring security", "security", "jwt", "oauth", "authentication", "authorization"] },
  { topic: "Spring Boot", keywords: ["spring boot", "springboot", "spring", "autoconfiguration", "boot"] },
  { topic: "Hibernate / JPA", keywords: ["hibernate", "jpa", "orm", "entity", "persistence", "lazy loading", "fetch"] },
  { topic: "JDBC", keywords: ["jdbc", "database connection", "datasource"] },
  { topic: "Collections & Data Structures", keywords: ["collections", "hashmap", "arraylist", "linkedlist", "data structure", "collection"] },
  { topic: "SQL Joins", keywords: ["sql", "joins", "join", "inner join", "outer join", "left join", "right join", "query"] },
  { topic: "Core Java", keywords: ["java", "oops", "oop", "polymorphism", "inheritance", "abstraction", "encapsulation", "interface"] },
  { topic: "Multithreading", keywords: ["thread", "multithreading", "concurrent", "synchronization", "deadlock", "race condition"] },
  { topic: "REST API Design", keywords: ["rest", "restful", "api", "endpoint", "http", "status code"] },
  { topic: "React / Frontend", keywords: ["react", "frontend", "javascript", "hooks", "state", "component", "dom"] },
  { topic: "DSA - Arrays & Strings", keywords: ["array", "string", "sliding window", "two pointer"] },
  { topic: "DSA - Trees & Graphs", keywords: ["tree", "graph", "bfs", "dfs", "binary tree", "traversal"] },
  { topic: "DSA - Dynamic Programming", keywords: ["dynamic programming", "dp", "memoization", "recursion"] },
  { topic: "System Design", keywords: ["system design", "scalability", "microservices", "architecture", "load balancer", "cache"] },
];

function detectWeaknesses(feedbackTexts: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const text of feedbackTexts) {
    const lower = text.toLowerCase();
    for (const { topic, keywords } of WEAKNESS_PATTERNS) {
      for (const kw of keywords) {
        if (lower.includes(kw)) {
          counts[topic] = (counts[topic] ?? 0) + 1;
          break;
        }
      }
    }
  }
  return counts;
}

const STUDY_RESOURCES: Record<string, string[]> = {
  "Spring Security": ["Spring Security docs", "Baeldung Spring Security series", "Spring Boot Security tutorial"],
  "Spring Boot": ["Spring Boot official docs", "Spring Boot in Action book", "Baeldung Spring Boot guide"],
  "Hibernate / JPA": ["Hibernate ORM docs", "Java Persistence with Hibernate book", "Baeldung JPA guide"],
  "JDBC": ["JDBC Tutorial - Oracle docs", "Baeldung JDBC guide"],
  "Collections & Data Structures": ["Java Collections Framework docs", "Effective Java - Chapter 9"],
  "SQL Joins": ["SQL Zoo", "Mode SQL Tutorial", "LeetCode SQL problems"],
  "Core Java": ["Effective Java book", "Java The Complete Reference", "Oracle Java tutorials"],
  "Multithreading": ["Java Concurrency in Practice", "Baeldung concurrency guide"],
  "REST API Design": ["RESTful Web Services book", "API Design Patterns", "REST API Tutorial"],
  "React / Frontend": ["React official docs", "Full Stack Open course", "The Road to React"],
  "DSA - Arrays & Strings": ["LeetCode Easy array problems", "NeetCode roadmap"],
  "DSA - Trees & Graphs": ["LeetCode tree problems", "NeetCode Trees & Graphs"],
  "DSA - Dynamic Programming": ["Dynamic Programming patterns", "LeetCode DP problems", "Grokking DP"],
  "System Design": ["Designing Data-Intensive Applications", "System Design Primer GitHub", "Grokking System Design"],
};

router.get("/interview-feedback", async (_req, res): Promise<void> => {
  const feedback = await db.select().from(interviewFeedbackTable);
  res.json(feedback);
});

router.post("/interview-feedback", async (req, res): Promise<void> => {
  const parsed = CreateInterviewFeedbackBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Auto-detect weaknesses
  const counts = detectWeaknesses([parsed.data.feedbackText]);
  const detectedWeaknesses = JSON.stringify(
    Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([topic]) => topic)
  );

  const [entry] = await db
    .insert(interviewFeedbackTable)
    .values({ ...parsed.data, detectedWeaknesses })
    .returning();
  res.status(201).json(entry);
});

router.delete("/interview-feedback/:id", async (req, res): Promise<void> => {
  const params = DeleteInterviewFeedbackParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [entry] = await db
    .delete(interviewFeedbackTable)
    .where(eq(interviewFeedbackTable.id, params.data.id))
    .returning();
  if (!entry) {
    res.status(404).json({ error: "Feedback not found" });
    return;
  }
  res.sendStatus(204);
});

router.get("/interview-feedback/weaknesses", async (_req, res): Promise<void> => {
  const allFeedback = await db.select().from(interviewFeedbackTable);

  if (allFeedback.length === 0) {
    res.json({ totalFeedbackAnalyzed: 0, weakTopics: [], studyPlan: [] });
    return;
  }

  const texts = allFeedback.map((f) => f.feedbackText);
  const counts = detectWeaknesses(texts);

  const weakTopics = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([topic, frequency]) => ({
      topic,
      frequency,
      severity: frequency >= 3 ? "high" : frequency === 2 ? "medium" : "low",
    }));

  const studyPlan = weakTopics.slice(0, 5).map(({ topic, frequency }) => ({
    topic,
    resources: STUDY_RESOURCES[topic] ?? ["Search official documentation", "Practice on LeetCode"],
    estimatedDays: frequency >= 3 ? 14 : frequency === 2 ? 7 : 3,
  }));

  res.json({
    totalFeedbackAnalyzed: allFeedback.length,
    weakTopics,
    studyPlan,
  });
});

export default router;
