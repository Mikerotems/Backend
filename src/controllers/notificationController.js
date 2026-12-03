const prisma = require("../config/prisma");

async function listNotifications(req, res, next) {
  try {
    const notifications = await prisma.notification.findMany({
      where: {
        workspaceId: req.auth.workspaceId,
        userId: req.auth.userId,
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    return res.status(200).json({ unreadCount, notifications });
  } catch (err) {
    return next(err);
  }
}

async function markAllRead(req, res, next) {
  try {
    await prisma.notification.updateMany({
      where: {
        workspaceId: req.auth.workspaceId,
        userId: req.auth.userId,
        isRead: false,
      },
      data: { isRead: true },
    });
    return res.status(200).json({ updated: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listNotifications, markAllRead };