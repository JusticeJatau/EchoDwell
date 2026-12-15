import { Router } from "express";
import {
  dashboard,
  getSettings,
  listOrganizations,
  listPendingProperties,
  listUsers,
  listPayments,
  listAuditLogs,
  updateUserStatus,
  reviewOrganization,
  reviewProperty,
  updateSettings,
} from "../controllers/adminController.js";
import { allowRoles, protect } from "../middleware/auth.js";
const router = Router();
router.use(protect, allowRoles("platform_admin"));
router.get("/dashboard", dashboard);
router.get("/settings", getSettings);
router.patch("/settings", updateSettings);
router.get("/organizations", listOrganizations);
router.get("/users", listUsers);
router.patch("/users/:id/status", updateUserStatus);
router.get("/payments", listPayments);
router.get("/audit-logs", listAuditLogs);
router.patch("/organizations/:id/review", reviewOrganization);
router.get("/properties/pending", listPendingProperties);
router.patch("/properties/:id/review", reviewProperty);
export default router;
