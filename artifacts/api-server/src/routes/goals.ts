import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, goalsTable } from "@workspace/db";
import {
  UpdateGoalParams,
  DeleteGoalParams,
  GetRoadmapQueryParams,
  CreateGoalBody,
  UpdateGoalBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

const ROADMAPS: Record<string, { phase: number; title: string; topics: string[]; estimatedWeeks: number; resources: string[] }[]> = {
  "java full stack developer": [
    {
      phase: 1,
      title: "Core Java Fundamentals",
      topics: ["OOP Concepts", "Collections Framework", "Exception Handling", "Generics", "Streams & Lambda"],
      estimatedWeeks: 4,
      resources: ["Java The Complete Reference", "Oracle Java Tutorials", "Effective Java"],
    },
    {
      phase: 2,
      title: "Database & SQL",
      topics: ["SQL Basics", "Joins & Aggregations", "Indexes", "Transactions", "JDBC"],
      estimatedWeeks: 3,
      resources: ["SQL Zoo", "MySQL Documentation", "JDBC Tutorial"],
    },
    {
      phase: 3,
      title: "Servlet / JSP & Web Basics",
      topics: ["HTTP Protocol", "Servlets", "JSP", "MVC Pattern", "Session Management"],
      estimatedWeeks: 2,
      resources: ["Head First Servlets & JSP", "Baeldung Servlet guide"],
    },
    {
      phase: 4,
      title: "Hibernate & JPA",
      topics: ["ORM Concepts", "Entity Mapping", "JPQL", "Lazy vs Eager Loading", "Caching"],
      estimatedWeeks: 3,
      resources: ["Hibernate ORM docs", "Java Persistence with Hibernate", "Baeldung JPA series"],
    },
    {
      phase: 5,
      title: "Spring Framework",
      topics: ["IoC & Dependency Injection", "Spring MVC", "Spring AOP", "Spring Data JPA", "Bean Lifecycle"],
      estimatedWeeks: 4,
      resources: ["Spring Framework docs", "Spring in Action book", "Baeldung Spring guides"],
    },
    {
      phase: 6,
      title: "Spring Boot",
      topics: ["Auto-configuration", "Spring Boot Starters", "Spring Security", "JWT Authentication", "REST API"],
      estimatedWeeks: 4,
      resources: ["Spring Boot docs", "Spring Boot in Action", "Baeldung Spring Security"],
    },
    {
      phase: 7,
      title: "Frontend Development",
      topics: ["HTML/CSS", "JavaScript ES6+", "React Basics", "React Hooks", "REST API Integration"],
      estimatedWeeks: 4,
      resources: ["React official docs", "Full Stack Open course", "MDN Web Docs"],
    },
    {
      phase: 8,
      title: "Projects & Interview Prep",
      topics: ["Build 2-3 Full Stack Projects", "DSA Practice", "System Design Basics", "Mock Interviews", "Resume Polish"],
      estimatedWeeks: 6,
      resources: ["LeetCode", "System Design Primer", "GitHub portfolio setup"],
    },
  ],
  "backend developer": [
    {
      phase: 1,
      title: "Core Programming",
      topics: ["Java / Python fundamentals", "OOP", "Data Structures", "Algorithms"],
      estimatedWeeks: 4,
      resources: ["Effective Java", "Python docs"],
    },
    {
      phase: 2,
      title: "Databases",
      topics: ["SQL", "PostgreSQL", "Indexing", "Query Optimization", "NoSQL basics"],
      estimatedWeeks: 3,
      resources: ["PostgreSQL docs", "Database Internals book"],
    },
    {
      phase: 3,
      title: "Backend Frameworks",
      topics: ["Spring Boot / Django / Node.js", "REST API Design", "Authentication", "Middleware"],
      estimatedWeeks: 5,
      resources: ["Framework official docs", "RESTful Web Services book"],
    },
    {
      phase: 4,
      title: "System Design & DevOps",
      topics: ["Microservices", "Docker", "CI/CD", "Caching (Redis)", "Message Queues"],
      estimatedWeeks: 4,
      resources: ["Designing Data-Intensive Applications", "Docker docs"],
    },
  ],
  "frontend developer": [
    {
      phase: 1,
      title: "HTML, CSS & JavaScript Basics",
      topics: ["HTML5 Semantics", "CSS Flexbox & Grid", "JavaScript ES6+", "DOM Manipulation"],
      estimatedWeeks: 4,
      resources: ["MDN Web Docs", "CSS Tricks", "JavaScript.info"],
    },
    {
      phase: 2,
      title: "React Fundamentals",
      topics: ["React Hooks", "Component Patterns", "State Management", "React Router"],
      estimatedWeeks: 4,
      resources: ["React official docs", "Full Stack Open", "The Road to React"],
    },
    {
      phase: 3,
      title: "Tooling & Ecosystem",
      topics: ["TypeScript", "Vite / Webpack", "Testing", "REST API Integration"],
      estimatedWeeks: 3,
      resources: ["TypeScript Handbook", "Vite docs"],
    },
    {
      phase: 4,
      title: "Projects & Interview Prep",
      topics: ["Build portfolio projects", "Performance optimization", "Accessibility", "System Design basics"],
      estimatedWeeks: 4,
      resources: ["web.dev", "LeetCode", "Frontend Interview Handbook"],
    },
  ],
};

function getClosestRoadmap(goal: string) {
  const lower = goal.toLowerCase();
  for (const [key, phases] of Object.entries(ROADMAPS)) {
    if (lower.includes(key) || key.split(" ").some((w) => lower.includes(w))) {
      return { key, phases };
    }
  }
  // Default fallback
  return { key: "java full stack developer", phases: ROADMAPS["java full stack developer"] };
}

router.get("/goals", async (_req, res): Promise<void> => {
  const goals = await db.select().from(goalsTable).orderBy(desc(goalsTable.createdAt));
  res.json(goals);
});

router.post("/goals", async (req, res): Promise<void> => {
  const parsed = CreateGoalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [goal] = await db.insert(goalsTable).values(parsed.data).returning();
  res.status(201).json(goal);
});

router.get("/goals/roadmap", async (req, res): Promise<void> => {
  const query = GetRoadmapQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }
  const { phases } = getClosestRoadmap(query.data.goal);
  res.json({ goal: query.data.goal, phases });
});

router.patch("/goals/:id", async (req, res): Promise<void> => {
  const params = UpdateGoalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateGoalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [goal] = await db
    .update(goalsTable)
    .set(parsed.data)
    .where(eq(goalsTable.id, params.data.id))
    .returning();
  if (!goal) {
    res.status(404).json({ error: "Goal not found" });
    return;
  }
  res.json(goal);
});

router.delete("/goals/:id", async (req, res): Promise<void> => {
  const params = DeleteGoalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [goal] = await db
    .delete(goalsTable)
    .where(eq(goalsTable.id, params.data.id))
    .returning();
  if (!goal) {
    res.status(404).json({ error: "Goal not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
