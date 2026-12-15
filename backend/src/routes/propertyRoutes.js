import { Router } from "express";
import {
  createProperty,
  archiveProperty,
  getProperty,
  getManageProperty,
  listProperties,
  myProperties,
  submitProperty,
  updateProperty,
} from "../controllers/propertyController.js";
import { allowRoles, protect } from "../middleware/auth.js";\nimport { redisCache } from "../middleware/redisCache.js";
const router = Router();
router.get("/", redisCache("properties", 90), listProperties);
router.get(
  "/mine",
  protect,
  allowRoles(
    "owner",
    "agent",
    "agency_admin",
    "agency_agent",
    "platform_admin",
  ),
  myProperties,
);
router.get("/:id/manage", protect, getManageProperty);
router.get("/:slug", redisCache("property-detail", 90), getProperty);
router.post("/", protect, allowRoles("owner", "agency_admin"), createProperty);
router.patch(
  "/:id/archive",
  protect,
  allowRoles("owner", "agent", "agency_admin", "agency_agent", "platform_admin"),
  archiveProperty,
);
router.patch(
  "/:id",
  protect,
  allowRoles(
    "owner",
    "agent",
    "agency_admin",
    "agency_agent",
    "platform_admin",
  ),
  updateProperty,
);
router.post(
  "/:id/submit",
  protect,
  allowRoles("owner", "agent", "agency_admin", "agency_agent"),
  submitProperty,
);
export default router;
