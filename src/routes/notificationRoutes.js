const express = require("express");
const { authenticateAndScope } = require("../middleware/tenantContext");
const { listNotifications, markAllRead } = require("../controllers/notificationController");

const router = express.Router();

router.use(authenticateAndScope);

router.get("/", listNotifications);
router.post("/read-all", markAllRead);

module.exports = router;