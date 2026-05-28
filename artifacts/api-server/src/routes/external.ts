import { Router, type IRouter } from "express";

const router: IRouter = Router();

// Simple in-memory cache to avoid hammering public APIs
const cache: Record<string, { data: unknown; ts: number }> = {};
const TTL_MS = 5 * 60 * 1000; // 5 minutes

function getCache<T>(key: string): T | null {
  const entry = cache[key];
  if (entry && Date.now() - entry.ts < TTL_MS) return entry.data as T;
  return null;
}
function setCache(key: string, data: unknown) {
  cache[key] = { data, ts: Date.now() };
}

// ── HackerNews tech news ───────────────────────────────────────────────────
router.get("/external/tech-news", async (req, res): Promise<void> => {
  const limit = Math.min(Number(req.query.limit) || 10, 20);
  const cacheKey = `hn_top_${limit}`;
  const cached = getCache<unknown[]>(cacheKey);
  if (cached) { res.json(cached); return; }

  try {
    const idsRes = await fetch("https://hacker-news.firebaseio.com/v0/topstories.json");
    const ids: number[] = await idsRes.json();
    const topIds = ids.slice(0, limit * 2); // fetch extra to filter out non-tech

    const stories = await Promise.all(
      topIds.map((id) =>
        fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)
          .then((r) => r.json())
          .catch(() => null)
      )
    );

    const filtered = stories
      .filter((s) => s && s.type === "story" && s.title && (s.url || s.text))
      .slice(0, limit)
      .map((s) => ({
        id: s.id,
        title: s.title,
        url: s.url ?? `https://news.ycombinator.com/item?id=${s.id}`,
        score: s.score ?? 0,
        by: s.by ?? "unknown",
        time: s.time ?? 0,
        descendants: s.descendants ?? 0,
      }));

    setCache(cacheKey, filtered);
    res.json(filtered);
  } catch {
    res.json([]);
  }
});

// ── Programming quote (Quotable API) ─────────────────────────────────────
router.get("/external/quote", async (_req, res): Promise<void> => {
  const cached = getCache<unknown>("quote");
  if (cached) { res.json(cached); return; }

  // Curated fallback quotes in case API is down
  const fallbacks = [
    { content: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", author: "Martin Fowler", tags: ["programming"] },
    { content: "First, solve the problem. Then, write the code.", author: "John Johnson", tags: ["programming"] },
    { content: "Experience is the name everyone gives to their mistakes.", author: "Oscar Wilde", tags: ["wisdom"] },
    { content: "In order to be irreplaceable, one must always be different.", author: "Coco Chanel", tags: ["inspiration"] },
    { content: "Java is to JavaScript what car is to Carpet.", author: "Chris Heilmann", tags: ["programming"] },
    { content: "The best way to predict the future is to invent it.", author: "Alan Kay", tags: ["technology"] },
    { content: "Code is like humor. When you have to explain it, it's bad.", author: "Cory House", tags: ["programming"] },
    { content: "Simplicity is the soul of efficiency.", author: "Austin Freeman", tags: ["programming"] },
    { content: "Before software can be reusable it first has to be usable.", author: "Ralph Johnson", tags: ["programming"] },
    { content: "Make it work, make it right, make it fast.", author: "Kent Beck", tags: ["programming"] },
  ];

  try {
    const r = await fetch(
      "https://api.quotable.io/quotes/random?limit=1&tags=technology,wisdom,success,inspirational",
      { signal: AbortSignal.timeout(3000) }
    );
    if (r.ok) {
      const data: any[] = await r.json();
      if (data?.[0]) {
        const q = {
          content: data[0].content,
          author: data[0].author,
          tags: data[0].tags ?? [],
        };
        setCache("quote", q);
        res.json(q);
        return;
      }
    }
  } catch { /* fall through to fallback */ }

  const q = fallbacks[Math.floor(Math.random() * fallbacks.length)];
  setCache("quote", q);
  res.json(q);
});

// ── Programming joke (JokeAPI) ────────────────────────────────────────────
router.get("/external/joke", async (_req, res): Promise<void> => {
  const cached = getCache<unknown>("joke");
  if (cached) { res.json(cached); return; }

  const fallbacks = [
    { joke: "I've got a really good UDP joke to tell you but I don't know if you'll get it.", category: "Programming" },
    { joke: "Why do Java developers wear glasses? Because they don't C#.", category: "Programming" },
    { joke: "A SQL query walks into a bar, walks up to two tables and asks... 'Can I join you?'", category: "Programming" },
    { joke: "Why do programmers prefer dark mode? Because light attracts bugs.", category: "Programming" },
    { joke: "How many programmers does it take to change a light bulb? None, that's a hardware problem.", category: "Programming" },
    { joke: "There are only 10 types of people in this world: those who understand binary and those who don't.", category: "Programming" },
  ];

  try {
    const r = await fetch(
      "https://v2.jokeapi.dev/joke/Programming?blacklistFlags=nsfw,racist,sexist,explicit&type=single",
      { signal: AbortSignal.timeout(3000) }
    );
    if (r.ok) {
      const data = await r.json() as any;
      if (!data.error && data.joke) {
        const j = { joke: data.joke, category: data.category ?? "Programming", type: data.type ?? "single" };
        setCache("joke", j);
        res.json(j);
        return;
      }
    }
  } catch { /* fall through */ }

  const j = fallbacks[Math.floor(Math.random() * fallbacks.length)];
  setCache("joke", { ...j, type: "single" });
  res.json({ ...j, type: "single" });
});

// ── Dev.to articles ───────────────────────────────────────────────────────
router.get("/external/dev-articles", async (req, res): Promise<void> => {
  const tag = (req.query.tag as string) || "java";
  const limit = Math.min(Number(req.query.limit) || 8, 20);
  const cacheKey = `devto_${tag}_${limit}`;
  const cached = getCache<unknown[]>(cacheKey);
  if (cached) { res.json(cached); return; }

  try {
    const url = `https://dev.to/api/articles?tag=${encodeURIComponent(tag)}&per_page=${limit}&state=fresh`;
    const r = await fetch(url, {
      headers: { "User-Agent": "dev-growth-tracker" },
      signal: AbortSignal.timeout(5000),
    });
    if (r.ok) {
      const data: any[] = await r.json();
      const articles = data.map((a) => ({
        id: a.id,
        title: a.title,
        description: a.description ?? "",
        url: a.url,
        publishedAt: a.published_at ?? new Date().toISOString(),
        author: a.user?.name ?? "Unknown",
        tagList: a.tag_list ?? [],
        coverImage: a.cover_image ?? null,
        readingTimeMinutes: a.reading_time_minutes ?? 3,
      }));
      setCache(cacheKey, articles);
      res.json(articles);
      return;
    }
  } catch { /* fall through */ }

  res.json([]);
});

// ── Dev jobs (GraphQL Jobs public API) ───────────────────────────────────
router.get("/external/dev-jobs", async (req, res): Promise<void> => {
  const limit = Math.min(Number(req.query.limit) || 8, 20);
  const cacheKey = `devjobs_${limit}`;
  const cached = getCache<unknown[]>(cacheKey);
  if (cached) { res.json(cached); return; }

  // Use AI Dev Jobs public feed (no key required)
  // Fallback to static seed data so the section always shows something
  const fallbackJobs = [
    { id: "1", title: "Java Backend Developer", company: "Infosys", location: "Bangalore, India", url: "https://www.naukri.com/java-developer-jobs", postedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), tags: ["Java", "Spring Boot", "MySQL"], salary: "5-9 LPA" },
    { id: "2", title: "Full Stack Java Developer", company: "TCS", location: "Hyderabad, India", url: "https://www.naukri.com/full-stack-java-developer-jobs", postedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), tags: ["Java", "React", "Spring Boot"], salary: "6-12 LPA" },
    { id: "3", title: "Spring Boot Microservices Engineer", company: "Wipro", location: "Pune, India", url: "https://www.naukri.com/spring-boot-developer-jobs", postedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), tags: ["Spring Boot", "Microservices", "Docker"], salary: "8-15 LPA" },
    { id: "4", title: "Junior Java Developer", company: "HCL Technologies", location: "Chennai, India", url: "https://www.naukri.com/junior-java-developer-jobs", postedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), tags: ["Java", "JDBC", "SQL"], salary: "3-6 LPA" },
    { id: "5", title: "Backend Engineer - Java & Spring", company: "Cognizant", location: "Mumbai, India", url: "https://www.naukri.com/java-spring-developer-jobs", postedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), tags: ["Java", "Spring", "Hibernate"], salary: "7-14 LPA" },
    { id: "6", title: "React + Java Full Stack", company: "Capgemini", location: "Noida, India", url: "https://www.naukri.com/react-java-developer-jobs", postedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), tags: ["React", "Java", "REST API"], salary: "6-11 LPA" },
    { id: "7", title: "Java DSA Intern", company: "Freshworks", location: "Remote", url: "https://www.naukri.com/java-intern-jobs", postedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), tags: ["Java", "DSA", "LeetCode"], salary: "15-25k/month" },
    { id: "8", title: "Software Engineer (Java + SQL)", company: "Mphasis", location: "Bangalore, India", url: "https://www.naukri.com/software-engineer-java-jobs", postedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), tags: ["Java", "SQL", "REST API"], salary: "4-8 LPA" },
  ];

  try {
    // Try the GraphQL Jobs API
    const r = await fetch("https://api.graphql.jobs/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `{ jobs(input: { first: ${limit} }) { title company { name } cities { name } country { name } url tags { name } createdAt } }`
      }),
      signal: AbortSignal.timeout(4000),
    });
    if (r.ok) {
      const data: any = await r.json();
      const jobs = (data?.data?.jobs ?? []).map((j: any, i: number) => ({
        id: String(i + 1),
        title: j.title ?? "Developer",
        company: j.company?.name ?? "Unknown",
        location: j.cities?.[0]?.name ?? j.country?.name ?? "Remote",
        url: j.url ?? "https://graphql.jobs",
        postedAt: j.createdAt ?? new Date().toISOString(),
        tags: (j.tags ?? []).map((t: any) => t.name),
        salary: null,
      }));
      if (jobs.length > 0) {
        setCache(cacheKey, jobs);
        res.json(jobs);
        return;
      }
    }
  } catch { /* fall through to fallback */ }

  setCache(cacheKey, fallbackJobs.slice(0, limit));
  res.json(fallbackJobs.slice(0, limit));
});

export default router;
