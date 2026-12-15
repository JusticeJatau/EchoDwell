import { Router } from "express";
import { uploadPropertyImage, uploadVerificationDocument } from "../controllers/mediaController.js";
import { allowRoles, protect } from "../middleware/auth.js";

const router = Router();
router.use(protect, allowRoles("owner", "agency_admin"));
router.post("/property-image", uploadPropertyImage);
router.post("/verification-document", uploadVerificationDocument);
export default router;
