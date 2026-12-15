
const prisma = require("../config/prisma");

const createNotification = async ({
    userId,
    title,
    message,
    type = "GENERAL",
}) => {
    if (!userId || !title || !message) {
        throw new Error("userId, title and message are required");
    }

    return prisma.notification.create({
        data: {
            userId,
            title,
            message,
            type,
        },
    });
};

const getNotifications = async (userId, page = 1, limit = 20) => {
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));

    const skip = (safePage - 1) * safeLimit;

    const [notifications, total] = await Promise.all([
        prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
            skip,
            take: safeLimit,
        }),
        prisma.notification.count({
            where: { userId },
        }),
    ]);

    return {
        notifications,
        pagination: {
            page: safePage,
            limit: safeLimit,
            total,
            totalPages: Math.ceil(total / safeLimit),
        },
    };
};

const getUnreadCount = async (userId) => {
    return prisma.notification.count({
        where: {
            userId,
            isRead: false,
        },
    });
};

const markAsRead = async (userId, notificationId) => {
    const result = await prisma.notification.updateMany({
        where: {
            id: notificationId,
            userId,
            isRead: false,
        },
        data: {
            isRead: true,
        },
    });

    return result.count;
};

const markAllAsRead = async (userId) => {
    const result = await prisma.notification.updateMany({
        where: {
            userId,
            isRead: false,
        },
        data: {
            isRead: true,
        },
    });

    return result.count;
};

const deleteNotification = async (userId, notificationId) => {
    const result = await prisma.notification.deleteMany({
        where: {
            id: notificationId,
            userId,
        },
    });

    return result.count;
};

module.exports = {
    createNotification,
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
};
