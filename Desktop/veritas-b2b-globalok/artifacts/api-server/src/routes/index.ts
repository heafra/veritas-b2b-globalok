import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import chatRouter from "./chat";
import adminRouter from "./admin";
import uploadRouter from "./upload";
import dashboardRouter from "./dashboard";
import transactionsRouter from "./transactions";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(uploadRouter);
router.use(chatRouter);
router.use(dashboardRouter);
router.use(transactionsRouter);
router.use(adminRouter);

export default router;
