const express = require("express");
const { authenticateAndScope, requireRole } = require("../middleware/tenantContext");
const { validateBody } = require("../middleware/validate");
const {
  listAssets,
  createAsset,
  updateAsset,
  assignAsset,
  recoverAsset,
  deleteAsset,
  listHolidays,
  createHoliday,
  deleteHoliday,
  listAuditLogs,
  exportAuditLogsCsv,
} = require("../controllers/adminController");

const router = express.Router();

router.use(authenticateAndScope, requireRole("ADMIN", "HR_MANAGER"));

router.get("/assets", listAssets);
router.post("/assets", validateBody(["name", "serialNumber"]), createAsset);
router.put("/assets/:id", updateAsset);
router.post("/assets/:id/assign", validateBody(["employeeId"]), assignAsset);
router.post("/assets/:id/recover", recoverAsset);
router.delete("/assets/:id", deleteAsset);

router.get("/holidays", listHolidays);
router.post("/holidays", validateBody(["name", "date"]), createHoliday);
router.delete("/holidays/:id", deleteHoliday);

router.get("/audit-logs", listAuditLogs);
router.get("/audit-logs/export", exportAuditLogsCsv);

module.exports = router;