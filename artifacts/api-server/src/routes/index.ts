import { Router, type IRouter } from "express";
import healthRouter from "./health";
import skillsRouter from "./skills";
import habitsRouter from "./habits";
import interviewRouter from "./interview";
import projectsRouter from "./projects";
import goalsRouter from "./goals";
import applicationsRouter from "./applications";
import githubRouter from "./github";
import dashboardRouter from "./dashboard";
import externalRouter from "./external";

const router: IRouter = Router();

router.use(healthRouter);
router.use(skillsRouter);
router.use(habitsRouter);
router.use(interviewRouter);
router.use(projectsRouter);
router.use(goalsRouter);
router.use(applicationsRouter);
router.use(githubRouter);
router.use(dashboardRouter);
router.use(externalRouter);

export default router;
