import { Router } from "express";
import {
  listSavedProperties,
  removeSavedProperty,
  saveProperty,
} from "../controllers/savedPropertyController.js";
import { allowRoles, protect } from "../middleware/auth.js";

const router = Router();
router.use(protect, allowRoles("seeker"));
router.get("/", listSavedProperties);
router.post("/:propertyId", saveProperty);
router.delete("/:propertyId", removeSavedProperty);
export default router;
