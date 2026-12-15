const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/authenticate");
const notificationController = require("../controllers/notificationController");

router.use(authenticate);

router.get("/unread-count", notificationController.getUnreadCount);

router.get("/", notificationController.getNotifications);

router.patch("/read-all", notificationController.markAllAsRead);

router.patch("/:id/read", notificationController.markAsRead);

router.delete("/:id", notificationController.deleteNotification);

module.exports = router;
