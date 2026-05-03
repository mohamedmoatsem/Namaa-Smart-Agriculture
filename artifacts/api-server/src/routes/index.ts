import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import farmsRouter from "./farms.js";
import cropHealthRouter from "./cropHealth.js";
import irrigationRouter from "./irrigation.js";
import satelliteRouter from "./satellite.js";
import dashboardRouter from "./dashboard.js";
import adminRouter from "./admin.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(farmsRouter);
router.use(cropHealthRouter);
router.use(irrigationRouter);
router.use(satelliteRouter);
router.use(dashboardRouter);
router.use(adminRouter);

export default router;
