const prisma = require("../config/prisma");

const getAnalytics = async () => {
    const [
        totalUsers,
        activeUsers,
        verifiedUsers,
        totalInvitations,
        pendingInvitations,
        acceptedInvitations,
        totalNotifications,
        unreadNotifications,
    ] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { isActive: true } }),
        prisma.user.count({ where: { isEmailVerified: true } }),
        prisma.invitation.count(),
        prisma.invitation.count({ where: { status: "PENDING" } }),
        prisma.invitation.count({ where: { status: "ACCEPTED" } }),
        prisma.notification.count(),
        prisma.notification.count({ where: { isRead: false } }),
    ]);

    return {
        users: {
            total: totalUsers,
            active: activeUsers,
            verified: verifiedUsers,
        },
        invitations: {
            total: totalInvitations,
            pending: pendingInvitations,
            accepted: acceptedInvitations,
        },
        notifications: {
            total: totalNotifications,
            unread: unreadNotifications,
        },
        generatedAt: new Date().toISOString(),
    };
};

const escapeCsv = (value) => {
    const text = String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
};

const exportAnalyticsCsv = async () => {
    const analytics = await getAnalytics();

    const rows = [
        ["Category", "Metric", "Value"],
        ["Users", "Total users", analytics.users.total],
        ["Users", "Active users", analytics.users.active],
        ["Users", "Verified users", analytics.users.verified],
        ["Invitations", "Total invitations", analytics.invitations.total],
        ["Invitations", "Pending invitations", analytics.invitations.pending],
        ["Invitations", "Accepted invitations", analytics.invitations.accepted],
        ["Notifications", "Total notifications", analytics.notifications.total],
        ["Notifications", "Unread notifications", analytics.notifications.unread],
        ["Report", "Generated at", analytics.generatedAt],
    ];

    return rows.map((row) => row.map(escapeCsv).join(",")).join("\n");
};

module.exports = {
    getAnalytics,
    exportAnalyticsCsv,
};