import { Router } from "express";
import {
  getOverview,
  getQRAnalytics,
  getRecentScans
} from "../controllers/analyticsController.js";
import { requireAdmin, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAdmin, requireRole("admin", "superadmin"));

router.get("/overview", getOverview);
router.get("/qr/:id", getQRAnalytics);
router.get("/scans", getRecentScans);

export default router;
