const express = require("express");
const { authenticateUser } = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const { PERMISSIONS } = require("../constants/permissions");

const {
    getAnalytics,
    exportAnalyticsCsv,
} = require("../controllers/analyticsController");

const router = express.Router();

router.use(
    authenticateUser,
    authorize(PERMISSIONS.ANALYTICS_READ)
);

router.get("/", getAnalytics);
router.get("/export", exportAnalyticsCsv);

module.exports = router;