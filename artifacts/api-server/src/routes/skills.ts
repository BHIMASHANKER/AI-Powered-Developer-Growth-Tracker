import { Router, type IRouter } from "express";
import { eq, desc, gte, and } from "drizzle-orm";
import { db, skillsTable, skillLogsTable } from "@workspace/db";
import {
  GetSkillParams,
  UpdateSkillParams,
  DeleteSkillParams,
  ListSkillLogsParams,
  CreateSkillLogParams,
  CreateSkillBody,
  UpdateSkillBody,
  CreateSkillLogBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/skills", async (_req, res): Promise<void> => {
  const skills = await db.select().from(skillsTable).orderBy(desc(skillsTable.updatedAt));
  res.json(skills);
});

router.post("/skills", async (req, res): Promise<void> => {
  const parsed = CreateSkillBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [skill] = await db.insert(skillsTable).values(parsed.data).returning();
  res.status(201).json(skill);
});

router.get("/skills/weekly-report", async (_req, res): Promise<void> => {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(weekStart.getDate() - 7);

  const skills = await db.select().from(skillsTable);
  const logs = await db
    .select()
    .from(skillLogsTable)
    .where(gte(skillLogsTable.logDate, weekStart))
    .orderBy(skillLogsTable.logDate);

  let totalHoursLearned = 0;
  const skillDataMap: Record<number, { skillId: number; skillName: string; growth: number; hours: number }> = {};

  for (const log of logs) {
    totalHoursLearned += log.hoursSpent ?? 0;
    if (!skillDataMap[log.skillId]) {
      const skill = skills.find((s) => s.id === log.skillId);
      skillDataMap[log.skillId] = {
        skillId: log.skillId,
        skillName: skill?.name ?? "Unknown",
        growth: 0,
        hours: 0,
      };
    }
    skillDataMap[log.skillId].growth += log.progressDelta;
    skillDataMap[log.skillId].hours += log.hoursSpent ?? 0;
  }

  const reportSkills = Object.values(skillDataMap).map((sd) => {
    const skill = skills.find((s) => s.id === sd.skillId);
    const startLevel = Math.max(0, (skill?.currentLevel ?? 0) - sd.growth);
    return {
      skillId: sd.skillId,
      skillName: sd.skillName,
      startLevel,
      endLevel: skill?.currentLevel ?? 0,
      growth: sd.growth,
    };
  });

  const topGrowthSkill =
    reportSkills.length > 0
      ? reportSkills.reduce((best, s) => (s.growth > best.growth ? s : best)).skillName
      : null;

  res.json({
    weekStart: weekStart.toISOString(),
    weekEnd: now.toISOString(),
    totalHoursLearned,
    topGrowthSkill,
    skills: reportSkills,
  });
});

router.get("/skills/:id", async (req, res): Promise<void> => {
  const params = GetSkillParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [skill] = await db.select().from(skillsTable).where(eq(skillsTable.id, params.data.id));
  if (!skill) {
    res.status(404).json({ error: "Skill not found" });
    return;
  }
  res.json(skill);
});

router.patch("/skills/:id", async (req, res): Promise<void> => {
  const params = UpdateSkillParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateSkillBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [skill] = await db
    .update(skillsTable)
    .set(parsed.data)
    .where(eq(skillsTable.id, params.data.id))
    .returning();
  if (!skill) {
    res.status(404).json({ error: "Skill not found" });
    return;
  }
  res.json(skill);
});

router.delete("/skills/:id", async (req, res): Promise<void> => {
  const params = DeleteSkillParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [skill] = await db.delete(skillsTable).where(eq(skillsTable.id, params.data.id)).returning();
  if (!skill) {
    res.status(404).json({ error: "Skill not found" });
    return;
  }
  res.sendStatus(204);
});

router.get("/skills/:id/logs", async (req, res): Promise<void> => {
  const params = ListSkillLogsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const logs = await db
    .select()
    .from(skillLogsTable)
    .where(eq(skillLogsTable.skillId, params.data.id))
    .orderBy(desc(skillLogsTable.logDate));
  res.json(logs);
});

router.post("/skills/:id/logs", async (req, res): Promise<void> => {
  const params = CreateSkillLogParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateSkillLogBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [log] = await db
    .insert(skillLogsTable)
    .values({ ...parsed.data, skillId: params.data.id, logDate: new Date() })
    .returning();

  // Update skill's current level
  const [skill] = await db.select().from(skillsTable).where(eq(skillsTable.id, params.data.id));
  if (skill) {
    const newLevel = Math.min(100, Math.max(0, skill.currentLevel + parsed.data.progressDelta));
    await db.update(skillsTable).set({ currentLevel: newLevel }).where(eq(skillsTable.id, params.data.id));
  }

  res.status(201).json(log);
});

export default router;
