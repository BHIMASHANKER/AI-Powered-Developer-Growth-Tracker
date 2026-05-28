import { Router, type IRouter } from "express";
import { eq, desc, gte, sql } from "drizzle-orm";
import { db, habitEntriesTable } from "@workspace/db";
import {
  ListHabitsQueryParams,
  UpdateHabitParams,
  DeleteHabitParams,
  CreateHabitBody,
  UpdateHabitBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/habits", async (req, res): Promise<void> => {
  const query = ListHabitsQueryParams.safeParse(req.query);
  const limit = query.success && query.data.limit ? query.data.limit : 30;
  const entries = await db
    .select()
    .from(habitEntriesTable)
    .orderBy(desc(habitEntriesTable.date))
    .limit(limit);
  res.json(entries);
});

router.post("/habits", async (req, res): Promise<void> => {
  const parsed = CreateHabitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [entry] = await db.insert(habitEntriesTable).values(parsed.data).returning();
  res.status(201).json(entry);
});

router.get("/habits/streak", async (_req, res): Promise<void> => {
  const entries = await db
    .select()
    .from(habitEntriesTable)
    .orderBy(desc(habitEntriesTable.date));

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let totalCodingHours = 0;
  let totalProblemsSolved = 0;
  let lastLogDate: Date | null = null;

  if (entries.length > 0) {
    // Calculate total stats
    for (const e of entries) {
      totalCodingHours += e.codingHours ?? 0;
      totalProblemsSolved += e.problemsSolved ?? 0;
    }
    lastLogDate = entries[0].date;

    // Calculate streak (consecutive days)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dateSet = new Set(
      entries.map((e) => {
        const d = new Date(e.date);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      })
    );

    let checkDate = new Date(today);
    while (dateSet.has(checkDate.getTime())) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    // Calculate longest streak
    const sortedDates = Array.from(dateSet).sort();
    tempStreak = 1;
    for (let i = 1; i < sortedDates.length; i++) {
      const diff = (sortedDates[i] - sortedDates[i - 1]) / (1000 * 60 * 60 * 24);
      if (diff === 1) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, currentStreak, 1);
  }

  res.json({
    currentStreak,
    longestStreak,
    totalDaysLogged: entries.length,
    totalCodingHours,
    totalProblemsSolved,
    lastLogDate: lastLogDate?.toISOString() ?? null,
  });
});

router.patch("/habits/:id", async (req, res): Promise<void> => {
  const params = UpdateHabitParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateHabitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [entry] = await db
    .update(habitEntriesTable)
    .set(parsed.data)
    .where(eq(habitEntriesTable.id, params.data.id))
    .returning();
  if (!entry) {
    res.status(404).json({ error: "Habit entry not found" });
    return;
  }
  res.json(entry);
});

router.delete("/habits/:id", async (req, res): Promise<void> => {
  const params = DeleteHabitParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [entry] = await db
    .delete(habitEntriesTable)
    .where(eq(habitEntriesTable.id, params.data.id))
    .returning();
  if (!entry) {
    res.status(404).json({ error: "Habit entry not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
