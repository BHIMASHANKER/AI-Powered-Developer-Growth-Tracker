import { Router, type IRouter } from "express";
import { desc, gte, sql, count } from "drizzle-orm";
import { db, skillsTable, skillLogsTable, habitEntriesTable, projectsTable, goalsTable, jobApplicationsTable, interviewFeedbackTable } from "@workspace/db";
import { GetDashboardAnalyticsQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [skills, habitsThisWeek, projects, applications, habits] = await Promise.all([
    db.select().from(skillsTable),
    db.select().from(habitEntriesTable).where(gte(habitEntriesTable.date, weekAgo)),
    db.select().from(projectsTable),
    db.select().from(jobApplicationsTable),
    db.select().from(habitEntriesTable).orderBy(desc(habitEntriesTable.date)).limit(30),
  ]);

  // Current streak
  let currentStreak = 0;
  const dateSet = new Set(
    habits.map((e) => {
      const d = new Date(e.date);
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    })
  );
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let checkDate = new Date(today);
  while (dateSet.has(checkDate.getTime())) {
    currentStreak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }

  const topSkill = skills.length > 0
    ? skills.reduce((best, s) => (s.currentLevel > best.currentLevel ? s : best)).name
    : null;

  const averageSkillLevel = skills.length > 0
    ? skills.reduce((sum, s) => sum + s.currentLevel, 0) / skills.length
    : 0;

  const weeklyHoursLearned = habitsThisWeek.reduce((sum, h) => sum + (h.codingHours ?? 0), 0);

  res.json({
    skillsTracked: skills.length,
    habitsLoggedThisWeek: habitsThisWeek.length,
    projectsInProgress: projects.filter((p) => p.status === "in-progress").length,
    applicationsSent: applications.length,
    currentStreak,
    topSkill,
    averageSkillLevel: Math.round(averageSkillLevel),
    weeklyHoursLearned,
  });
});

router.get("/dashboard/job-readiness", async (_req, res): Promise<void> => {
  const [skills, projects, habits, interviews, applications, goals] = await Promise.all([
    db.select().from(skillsTable),
    db.select().from(projectsTable),
    db.select().from(habitEntriesTable).orderBy(desc(habitEntriesTable.date)).limit(30),
    db.select().from(interviewFeedbackTable),
    db.select().from(jobApplicationsTable),
    db.select().from(goalsTable).where(sql`status = 'active'`).limit(1),
  ]);

  // Skills score: average skill level
  const skillsScore = skills.length > 0
    ? Math.min(100, Math.round(skills.reduce((s, sk) => s + sk.currentLevel, 0) / skills.length))
    : 0;

  // Projects score: 25 pts per completed project, max 100
  const completedProjects = projects.filter((p) => p.status === "completed").length;
  const inProgressProjects = projects.filter((p) => p.status === "in-progress").length;
  const projectsScore = Math.min(100, completedProjects * 30 + inProgressProjects * 10);

  // DSA score: problems solved / 5 (so 100 problems = 20 score), capped at 100
  const totalProblems = habits.reduce((s, h) => s + (h.problemsSolved ?? 0), 0);
  const dsaScore = Math.min(100, totalProblems * 2);

  // Mock interview score: each mock interview is worth 10 pts, capped at 100
  const totalMockInterviews = habits.reduce((s, h) => s + (h.mockInterviews ?? 0), 0);
  const mockInterviewScore = Math.min(100, totalMockInterviews * 12);

  // Consistency score: streak-based
  const now = new Date();
  const dateSet = new Set(
    habits.map((e) => {
      const d = new Date(e.date);
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    })
  );
  let currentStreak = 0;
  let checkDate = new Date(now);
  checkDate.setHours(0, 0, 0, 0);
  while (dateSet.has(checkDate.getTime())) {
    currentStreak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }
  const consistencyScore = Math.min(100, currentStreak * 5 + habits.length * 2);

  const overallScore = Math.round(
    skillsScore * 0.3 + projectsScore * 0.2 + dsaScore * 0.2 + mockInterviewScore * 0.15 + consistencyScore * 0.15
  );

  const areasToImprove: string[] = [];
  if (skillsScore < 50) areasToImprove.push("Improve technical skill levels (aim for 60%+ in core skills)");
  if (projectsScore < 30) areasToImprove.push("Build and complete more projects");
  if (dsaScore < 30) areasToImprove.push("Practice more DSA problems on LeetCode");
  if (mockInterviewScore < 30) areasToImprove.push("Schedule more mock interviews");
  if (consistencyScore < 30) areasToImprove.push("Build a consistent daily learning habit");

  let recommendation = "";
  if (overallScore >= 80) recommendation = "You are highly ready for Java Full Stack roles. Start applying to target companies now.";
  else if (overallScore >= 60) recommendation = "You are well on your way. Focus on completing projects and practicing DSA to reach 80%.";
  else if (overallScore >= 40) recommendation = "Good progress! Increase daily study hours and complete at least 2 projects to boost your score.";
  else recommendation = "You are in early stages. Focus on core Java skills and build a daily learning habit consistently.";

  const targetRole = goals[0]?.targetRole ?? null;

  res.json({
    overallScore,
    targetRole,
    breakdown: {
      skillsScore,
      projectsScore,
      dsaScore,
      mockInterviewScore,
      consistencyScore,
    },
    recommendation,
    areasToImprove,
  });
});

router.get("/dashboard/analytics", async (req, res): Promise<void> => {
  const query = GetDashboardAnalyticsQueryParams.safeParse(req.query);
  const days = query.success && query.data.days ? query.data.days : 30;

  const since = new Date();
  since.setDate(since.getDate() - days);

  const [habits, skills, applications] = await Promise.all([
    db.select().from(habitEntriesTable).where(gte(habitEntriesTable.date, since)).orderBy(habitEntriesTable.date),
    db.select().from(skillsTable),
    db.select().from(jobApplicationsTable),
  ]);

  const skillLogs = await db
    .select()
    .from(skillLogsTable)
    .where(gte(skillLogsTable.logDate, since))
    .orderBy(skillLogsTable.logDate);

  // Daily habits
  const dailyHabits = habits.map((h) => ({
    date: h.date.toISOString().split("T")[0],
    codingHours: h.codingHours ?? 0,
    problemsSolved: h.problemsSolved ?? 0,
  }));

  // Skill growth
  const skillGrowthMap: Record<number, { start: number; totalGrowth: number }> = {};
  for (const log of skillLogs) {
    if (!skillGrowthMap[log.skillId]) {
      skillGrowthMap[log.skillId] = { start: 0, totalGrowth: 0 };
    }
    skillGrowthMap[log.skillId].totalGrowth += log.progressDelta;
  }
  const skillGrowth = skills.map((s) => ({
    skillName: s.name,
    startLevel: Math.max(0, s.currentLevel - (skillGrowthMap[s.id]?.totalGrowth ?? 0)),
    currentLevel: s.currentLevel,
    growth: skillGrowthMap[s.id]?.totalGrowth ?? 0,
  }));

  // Applications funnel
  const applicationsFunnel = {
    applied: applications.filter((a) => a.status === "applied").length,
    screening: applications.filter((a) => a.status === "screening").length,
    interview: applications.filter((a) => a.status === "interview").length,
    offer: applications.filter((a) => a.status === "offer").length,
    rejected: applications.filter((a) => a.status === "rejected").length,
  };

  // Weekly hours
  const weeklyHoursMap: Record<string, number> = {};
  for (const h of habits) {
    const weekStart = new Date(h.date);
    const day = weekStart.getDay();
    weekStart.setDate(weekStart.getDate() - day);
    weekStart.setHours(0, 0, 0, 0);
    const key = weekStart.toISOString().split("T")[0];
    weeklyHoursMap[key] = (weeklyHoursMap[key] ?? 0) + (h.codingHours ?? 0);
  }
  const weeklyHours = Object.entries(weeklyHoursMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, hours]) => ({ week, hours }));

  res.json({ dailyHabits, skillGrowth, applicationsFunnel, weeklyHours });
});

export default router;
