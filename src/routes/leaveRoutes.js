const express = require("express");
const leaveController = require("../controllers/leaveController");

const router = express.Router();

router.get("/", leaveController.getLeaveRequests);
router.post("/", leaveController.requestLeave);
router.patch("/:id/decision", leaveController.decideLeave);

module.exports = router;