const prisma = require("../config/prisma");

async function recordAuditLog({ workspaceId, actorUserId, category, action, targetType, targetId, metadata }) {
  return prisma.auditLog.create({
    data: {
      workspaceId,
      actorUserId: actorUserId || null,
      category,
      action,
      targetType,
      targetId: targetId || null,
      metadata: metadata || {},
    },
  });
}

module.exports = { recordAuditLog };