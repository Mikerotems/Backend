const notificationService = require("../services/notificationService");

const createNotification = async (req, res) => {
    try {
        const { title, message, type } = req.body;

        if (!title || !message) {
            return res.status(400).json({
                success: false,
                message: "Title and message are required",
            });
        }

        const notification = await notificationService.createNotification({
            userId: req.user.id,
            title,
            message,
            type,
        });

        return res.status(201).json({
            success: true,
            message: "Notification created successfully",
            data: notification,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const getNotifications = async (req, res) => {
    try {
        const result = await notificationService.getNotifications(
            req.user.id,
            req.query.page,
            req.query.limit
        );

        return res.status(200).json({
            success: true,
            data: result.notifications,
            pagination: result.pagination,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve notifications",
        });
    }
};

const getUnreadCount = async (req, res) => {
    try {
        const count = await notificationService.getUnreadCount(req.user.id);

        return res.status(200).json({
            success: true,
            unreadCount: count,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve unread notification count",
        });
    }
};

const markAsRead = async (req, res) => {
    try {
        const count = await notificationService.markAsRead(
            req.user.id,
            req.params.id
        );

        if (!count) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to mark notification as read",
        });
    }
};

const markAllAsRead = async (req, res) => {
    try {
        const count = await notificationService.markAllAsRead(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Notifications marked as read",
            updatedCount: count,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to mark notifications as read",
        });
    }
};

const deleteNotification = async (req, res) => {
    try {
        const count = await notificationService.deleteNotification(
            req.user.id,
            req.params.id
        );

        if (!count) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete notification",
        });
    }
};

module.exports = {
    createNotification,
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
};
