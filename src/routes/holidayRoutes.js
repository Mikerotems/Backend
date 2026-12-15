const express = require("express");
const { authenticateUser } = require("../middleware/authMiddleware");
const { resolveTenantContext, requireWorkspaceRole } = require("../middleware/tenantContext");
const {
  validateCreateHoliday,
  validateListHolidaysQuery,
  validateHolidayIdParam,
} = require("../validators/holidayValidator");
const {
  getHolidays,
  createHoliday,
  deleteHoliday,
} = require("../controllers/holidayController");

const router = express.Router();

router.use(authenticateUser, resolveTenantContext);

router.get("/", validateListHolidaysQuery, getHolidays);

router.post(
  "/",
  requireWorkspaceRole("ADMIN", "HR_MANAGER"),
  validateCreateHoliday,
  createHoliday
);

router.delete(
  "/:id",
  requireWorkspaceRole("ADMIN", "HR_MANAGER"),
  validateHolidayIdParam,
  deleteHoliday
);

module.exports = router;