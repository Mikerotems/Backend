
const express = require("express");
const controller = require("../controllers/auditLogController");
const authenticate = require("../middleware/authenticate");
const { resolveTenantContext } = require("../middleware/tenantContext");

const router = express.Router();

// Require authentication and workspace verification for all audit log routes
router.use(authenticate, resolveTenantContext);

// Route to retrieve all audit logs
router.get("/", controller.getAllAuditLogs);

// Route to export audit logs as a CSV file
router.get("/export", controller.exportAuditLogs);

module.exports = router;
