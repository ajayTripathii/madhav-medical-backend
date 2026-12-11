import { Router } from "express";
import {
  createQR,
  listQRs,
  getQR,
  updateQR,
  toggleQRStatus,
  deleteQR,
  downloadQR
} from "../controllers/qrController.js";
import { requireAdmin, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAdmin, requireRole("admin", "superadmin"));

router.post("/", createQR);
router.get("/", listQRs);
router.get("/:id/download", downloadQR);
router.get("/:id", getQR);
router.put("/:id", updateQR);
router.patch("/:id/status", toggleQRStatus);
router.delete("/:id", deleteQR);

export default router;
