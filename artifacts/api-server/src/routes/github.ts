import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, githubProfileTable } from "@workspace/db";
import {
  GetGithubActivityQueryParams,
  ConnectGithubBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function fetchGithubStats(username: string) {
  try {
    const eventsRes = await fetch(`https://api.github.com/users/${username}/events/public?per_page=100`, {
      headers: { "User-Agent": "dev-growth-tracker" },
    });
    if (!eventsRes.ok) throw new Error("GitHub API error");

    const events: any[] = await eventsRes.json();
    const pushEvents = events.filter((e: any) => e.type === "PushEvent");

    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    let totalCommits = 0;
    let weeklyCommits = 0;
    let prevWeekCommits = 0;
    const repoSet = new Set<string>();
    const activeDays = new Set<string>();

    for (const event of pushEvents) {
      const eventDate = new Date(event.created_at);
      const commits = event.payload?.commits?.length ?? 0;
      totalCommits += commits;
      repoSet.add(event.repo?.name ?? "");
      activeDays.add(eventDate.toDateString());

      if (eventDate >= oneWeekAgo) {
        weeklyCommits += commits;
      } else if (eventDate >= twoWeeksAgo) {
        prevWeekCommits += commits;
      }
    }

    const weeklyGrowth = prevWeekCommits > 0
      ? ((weeklyCommits - prevWeekCommits) / prevWeekCommits) * 100
      : weeklyCommits > 0 ? 100 : 0;

    // Simple streak calculation
    let currentStreak = 0;
    let checkDate = new Date(now);
    checkDate.setHours(0, 0, 0, 0);
    while (activeDays.has(checkDate.toDateString())) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    return {
      totalCommits,
      weeklyCommits,
      currentStreak,
      longestStreak: currentStreak,
      reposUpdated: repoSet.size,
      weeklyGrowth: Math.round(weeklyGrowth),
    };
  } catch {
    return {
      totalCommits: 0,
      weeklyCommits: 0,
      currentStreak: 0,
      longestStreak: 0,
      reposUpdated: 0,
      weeklyGrowth: 0,
    };
  }
}

router.get("/github/activity", async (req, res): Promise<void> => {
  const query = GetGithubActivityQueryParams.safeParse(req.query);
  const username = query.success ? query.data.username : undefined;

  const profiles = await db.select().from(githubProfileTable);
  const profile = username
    ? profiles.find((p) => p.username === username)
    : profiles[0];

  if (!profile && !username) {
    res.json({
      username: "",
      totalCommits: 0,
      currentStreak: 0,
      longestStreak: 0,
      weeklyCommits: 0,
      reposUpdated: 0,
      weeklyGrowth: 0,
      lastSyncedAt: null,
    });
    return;
  }

  const effectiveUsername = username ?? profile?.username ?? "";
  if (!effectiveUsername) {
    res.json({
      username: "",
      totalCommits: 0,
      currentStreak: 0,
      longestStreak: 0,
      weeklyCommits: 0,
      reposUpdated: 0,
      weeklyGrowth: 0,
      lastSyncedAt: null,
    });
    return;
  }

  const stats = await fetchGithubStats(effectiveUsername);
  res.json({
    username: effectiveUsername,
    ...stats,
    lastSyncedAt: new Date().toISOString(),
  });
});

router.post("/github/connect", async (req, res): Promise<void> => {
  const parsed = ConnectGithubBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const stats = await fetchGithubStats(parsed.data.username);

  const existing = await db
    .select()
    .from(githubProfileTable)
    .where(eq(githubProfileTable.username, parsed.data.username));

  let profile;
  if (existing.length > 0) {
    [profile] = await db
      .update(githubProfileTable)
      .set({ ...stats, lastSyncedAt: new Date() })
      .where(eq(githubProfileTable.username, parsed.data.username))
      .returning();
  } else {
    [profile] = await db
      .insert(githubProfileTable)
      .values({ username: parsed.data.username, ...stats, lastSyncedAt: new Date() })
      .returning();
  }

  res.json({
    username: profile.username,
    totalCommits: profile.totalCommits,
    currentStreak: profile.currentStreak,
    longestStreak: profile.longestStreak,
    weeklyCommits: profile.weeklyCommits,
    reposUpdated: profile.reposUpdated,
    weeklyGrowth: profile.weeklyGrowth,
    lastSyncedAt: profile.lastSyncedAt?.toISOString() ?? null,
  });
});

export default router;
