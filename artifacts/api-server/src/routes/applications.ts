import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, jobApplicationsTable } from "@workspace/db";
import {
  UpdateApplicationParams,
  DeleteApplicationParams,
  CreateApplicationBody,
  UpdateApplicationBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/applications", async (_req, res): Promise<void> => {
  const apps = await db.select().from(jobApplicationsTable).orderBy(desc(jobApplicationsTable.appliedDate));
  res.json(apps);
});

router.post("/applications", async (req, res): Promise<void> => {
  const parsed = CreateApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const data = {
    ...parsed.data,
    appliedDate: parsed.data.appliedDate ? new Date(parsed.data.appliedDate) : new Date(),
  };
  const [app] = await db.insert(jobApplicationsTable).values(data).returning();
  res.status(201).json(app);
});

router.patch("/applications/:id", async (req, res): Promise<void> => {
  const params = UpdateApplicationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [app] = await db
    .update(jobApplicationsTable)
    .set(parsed.data)
    .where(eq(jobApplicationsTable.id, params.data.id))
    .returning();
  if (!app) {
    res.status(404).json({ error: "Application not found" });
    return;
  }
  res.json(app);
});

router.delete("/applications/:id", async (req, res): Promise<void> => {
  const params = DeleteApplicationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [app] = await db
    .delete(jobApplicationsTable)
    .where(eq(jobApplicationsTable.id, params.data.id))
    .returning();
  if (!app) {
    res.status(404).json({ error: "Application not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
