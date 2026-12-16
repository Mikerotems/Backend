const prisma = require("../config/prisma");
const { AppError } = require("./errorHandler");

async function resolveTenantContext(req, _res, next) {
  try {
    const userId = req.user?.id || req.user?.userId;
    if (!userId) {
      return next(new AppError("Authentication required", 401, "UNAUTHORIZED"));
    }

    let workspaceId =
      req.headers["x-workspace-id"] ||
      req.params?.workspaceId ||
      req.query?.workspaceId ||
      req.body?.workspaceId ||
      req.user?.workspaceId;

    if (!workspaceId) {
      const memberships = await prisma.workspaceMember.findMany({
        where: { userId },
        select: { workspaceId: true },
      });

      if (memberships.length === 1) {
        workspaceId = memberships[0].workspaceId;
      } else if (memberships.length === 0) {
        return next(new AppError("User does not belong to any workspace", 403, "NO_WORKSPACE_MEMBERSHIP"));
      } else {
        return next(new AppError("Workspace context header (x-workspace-id) is required", 400, "MISSING_TENANT_CONTEXT"));
      }
    }

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: { workspaceId, userId },
      },
    });

    if (!membership) {
      return next(new AppError("Access denied for this workspace", 403, "FORBIDDEN_TENANT"));
    }

    req.tenant = {
      workspaceId,
      userId,
      role: membership.role,
    };

    return next();
  } catch (err) {
    return next(err);
  }
}

function requireWorkspaceRole(...allowedRoles) {
  return (req, _res, next) => {
    const role = req.tenant?.role;
    if (!role || !allowedRoles.includes(role)) {
      return next(new AppError("You do not have permission to perform this action", 403, "FORBIDDEN_ROLE"));
    }
    return next();
  };
}

module.exports = { resolveTenantContext, requireWorkspaceRole };