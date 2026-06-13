import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import holdersRouter from "./holders";
import notebooksRouter from "./notebooks";
import devicesRouter from "./devices";
import linesRouter from "./lines";
import dashboardRouter from "./dashboard";
import searchRouter from "./search";
import executiveRouter from "./executive";
import ticketsRouter from "./tickets";
import portalRouter from "./portal";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(holdersRouter);
router.use(notebooksRouter);
router.use(devicesRouter);
router.use(linesRouter);
router.use(dashboardRouter);
router.use(searchRouter);
router.use(executiveRouter);
router.use(ticketsRouter);
router.use(portalRouter);

export default router;
