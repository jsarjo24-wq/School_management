import { Router } from "express";
import {
  createClass,
  deleteClass,
  getClass,
  listClasses,
  updateClass,
} from "../controllers/classController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { checkId } from "../utils/request.js";

const router = Router();

// Everyone logged in can read. Only admins can change things.
router.use(requireAuth);
router.param("id", checkId);

router.get("/", listClasses);
router.get("/:id", getClass);
router.post("/", requireRole("admin"), createClass);
router.put("/:id", requireRole("admin"), updateClass);
router.delete("/:id", requireRole("admin"), deleteClass);

export default router;
