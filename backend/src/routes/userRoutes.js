import { Router } from "express";
import {
  createUser,
  deleteUser,
  getUser,
  listUsers,
  updateUser,
} from "../controllers/userController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { checkId } from "../utils/request.js";

const router = Router();

// Everything here is for admins only.
router.use(requireAuth, requireRole("admin"));
router.param("id", checkId);

router.get("/", listUsers);
router.get("/:id", getUser);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

export default router;
