import { Router } from "express";
import { uploadPropertyImage } from "../controllers/mediaController.js";
import { allowRoles, protect } from "../middleware/auth.js";

const router = Router();
router.use(protect, allowRoles("owner", "agency_admin"));
router.post("/property-image", uploadPropertyImage);
export default router;
