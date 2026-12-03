const express = require("express");
const { authenticateAndScope } = require("../middleware/tenantContext");
const { validateBody } = require("../middleware/validate");
const {
  clockIn,
  clockOut,
  getAttendanceHistory,
  getAttendanceSummary,
  listRequests,
  createRequest,
  cancelRequest,
} = require("../controllers/employeeController");

const router = express.Router();

router.use(authenticateAndScope);

router.post("/attendance/clock-in", clockIn);
router.post("/attendance/clock-out", clockOut);
router.get("/attendance/history", getAttendanceHistory);
router.get("/attendance/summary", getAttendanceSummary);

router.get("/requests", listRequests);
router.post("/requests", validateBody(["type", "subject"]), createRequest);
router.delete("/requests/:id/cancel", cancelRequest);

module.exports = router;