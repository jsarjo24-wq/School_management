import { Router } from "express";
import {
  createStudent,
  deleteStudent,
  getStudent,
  listStudents,
  updateStudent,
} from "../controllers/studentController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { checkId } from "../utils/request.js";

const router = Router();

// Everyone logged in can read. Only admins can change things.
router.use(requireAuth);
router.param("id", checkId);

router.get("/", listStudents);
router.get("/:id", getStudent);
router.post("/", requireRole("admin"), createStudent);
router.put("/:id", requireRole("admin"), updateStudent);
router.delete("/:id", requireRole("admin"), deleteStudent);

export default router;
