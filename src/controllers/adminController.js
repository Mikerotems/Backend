const prisma = require("../config/prisma");
const { recordAuditLog } = require("../services/auditService");

async function listAssets(req, res, next) {
  try {
    const assets = await prisma.asset.findMany({
      where: { workspaceId: req.auth.workspaceId },
      include: { assignedTo: { select: { id: true, fullName: true, employeeCode: true } } },
      orderBy: { createdAt: "desc" },
    });

    const summary = {
      total: assets.length,
      assigned: assets.filter((a) => a.status === "ASSIGNED").length,
      available: assets.filter((a) => a.status === "AVAILABLE").length,
    };

    return res.status(200).json({ summary, assets });
  } catch (err) {
    return next(err);
  }
}

async function createAsset(req, res, next) {
  try {
    const { name, serialNumber, category } = req.body;
    const asset = await prisma.asset.create({
      data: {
        workspaceId: req.auth.workspaceId,
        name,
        serialNumber,
        category: category || "Hardware",
        status: "AVAILABLE",
      },
    });

    await recordAuditLog({
      workspaceId: req.auth.workspaceId,
      actorUserId: req.auth.userId,
      category: "ASSETS",
      action: "ASSET_CREATED",
      targetType: "Asset",
      targetId: asset.id,
      metadata: { name, serialNumber },
    });

    return res.status(201).json({ asset });
  } catch (err) {
    return next(err);
  }
}

async function updateAsset(req, res, next) {
  try {
    const existing = await prisma.asset.findFirst({
      where: { id: req.params.id, workspaceId: req.auth.workspaceId },
    });
    if (!existing) {
      return res.status(404).json({ error: "Asset not found", code: "NOT_FOUND" });
    }

    const asset = await prisma.asset.update({
      where: { id: existing.id },
      data: {
        name: req.body.name ?? existing.name,
        serialNumber: req.body.serialNumber ?? existing.serialNumber,
        category: req.body.category ?? existing.category,
        status: req.body.status ?? existing.status,
      },
    });

    return res.status(200).json({ asset });
  } catch (err) {
    return next(err);
  }
}

async function assignAsset(req, res, next) {
  try {
    const { employeeId } = req.body;
    const asset = await prisma.asset.findFirst({
      where: { id: req.params.id, workspaceId: req.auth.workspaceId },
    });
    if (!asset) {
      return res.status(404).json({ error: "Asset not found", code: "NOT_FOUND" });
    }

    const updated = await prisma.asset.update({
      where: { id: asset.id },
      data: {
        status: "ASSIGNED",
        assignedToEmployeeId: employeeId,
        assignedAt: new Date(),
        recoveredAt: null,
      },
    });

    await recordAuditLog({
      workspaceId: req.auth.workspaceId,
      actorUserId: req.auth.userId,
      category: "ASSETS",
      action: "ASSET_ASSIGNED",
      targetType: "Asset",
      targetId: asset.id,
      metadata: { employeeId },
    });

    return res.status(200).json({ asset: updated });
  } catch (err) {
    return next(err);
  }
}

async function recoverAsset(req, res, next) {
  try {
    const asset = await prisma.asset.findFirst({
      where: { id: req.params.id, workspaceId: req.auth.workspaceId },
    });
    if (!asset) {
      return res.status(404).json({ error: "Asset not found", code: "NOT_FOUND" });
    }

    const updated = await prisma.asset.update({
      where: { id: asset.id },
      data: {
        status: "AVAILABLE",
        assignedToEmployeeId: null,
        recoveredAt: new Date(),
      },
    });

    await recordAuditLog({
      workspaceId: req.auth.workspaceId,
      actorUserId: req.auth.userId,
      category: "ASSETS",
      action: "ASSET_RECOVERED",
      targetType: "Asset",
      targetId: asset.id,
    });

    return res.status(200).json({ asset: updated });
  } catch (err) {
    return next(err);
  }
}

async function deleteAsset(req, res, next) {
  try {
    const asset = await prisma.asset.findFirst({
      where: { id: req.params.id, workspaceId: req.auth.workspaceId },
    });
    if (!asset) {
      return res.status(404).json({ error: "Asset not found", code: "NOT_FOUND" });
    }

    await prisma.asset.delete({ where: { id: asset.id } });

    await recordAuditLog({
      workspaceId: req.auth.workspaceId,
      actorUserId: req.auth.userId,
      category: "ASSETS",
      action: "ASSET_DELETED",
      targetType: "Asset",
      targetId: asset.id,
    });

    return res.status(200).json({ deleted: true, id: asset.id });
  } catch (err) {
    return next(err);
  }
}

async function listHolidays(req, res, next) {
  try {
    const holidays = await prisma.holiday.findMany({
      where: { workspaceId: req.auth.workspaceId },
      orderBy: { date: "asc" },
    });
    return res.status(200).json({ holidays });
  } catch (err) {
    return next(err);
  }
}

async function createHoliday(req, res, next) {
  try {
    const { name, date, isStatutory } = req.body;
    const holiday = await prisma.holiday.create({
      data: {
        workspaceId: req.auth.workspaceId,
        name,
        date: new Date(date),
        isStatutory: Boolean(isStatutory),
      },
    });

    await recordAuditLog({
      workspaceId: req.auth.workspaceId,
      actorUserId: req.auth.userId,
      category: "HOLIDAYS",
      action: "HOLIDAY_CREATED",
      targetType: "Holiday",
      targetId: holiday.id,
      metadata: { name, date },
    });

    return res.status(201).json({ holiday });
  } catch (err) {
    return next(err);
  }
}

async function deleteHoliday(req, res, next) {
  try {
    const holiday = await prisma.holiday.findFirst({
      where: { id: req.params.id, workspaceId: req.auth.workspaceId },
    });
    if (!holiday) {
      return res.status(404).json({ error: "Holiday not found", code: "NOT_FOUND" });
    }

    await prisma.holiday.delete({ where: { id: holiday.id } });

    await recordAuditLog({
      workspaceId: req.auth.workspaceId,
      actorUserId: req.auth.userId,
      category: "HOLIDAYS",
      action: "HOLIDAY_DELETED",
      targetType: "Holiday",
      targetId: holiday.id,
    });

    return res.status(200).json({ deleted: true, id: holiday.id });
  } catch (err) {
    return next(err);
  }
}

async function listAuditLogs(req, res, next) {
  try {
    const { category, search } = req.query;
    const where = {
      workspaceId: req.auth.workspaceId,
      ...(category ? { category: String(category) } : {}),
      ...(search
        ? {
            OR: [
              { action: { contains: String(search), mode: "insensitive" } },
              { targetType: { contains: String(search), mode: "insensitive" } },
              { targetId: { contains: String(search), mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const logs = await prisma.auditLog.findMany({
      where,
      include: { actor: { select: { id: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return res.status(200).json({ logs });
  } catch (err) {
    return next(err);
  }
}

async function exportAuditLogsCsv(req, res, next) {
  try {
    const logs = await prisma.auditLog.findMany({
      where: { workspaceId: req.auth.workspaceId },
      include: { actor: { select: { email: true } } },
      orderBy: { createdAt: "desc" },
      take: 1000,
    });

    const header = "id,createdAt,category,action,targetType,targetId,actorEmail";
    const rows = logs.map((l) =>
      [
        l.id,
        l.createdAt.toISOString(),
        l.category,
        l.action,
        l.targetType,
        l.targetId || "",
        l.actor?.email || "",
      ]
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(",")
    );

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="audit-logs.csv"');
    return res.status(200).send([header, ...rows].join("\n"));
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listAssets,
  createAsset,
  updateAsset,
  assignAsset,
  recoverAsset,
  deleteAsset,
  listHolidays,
  createHoliday,
  deleteHoliday,
  listAuditLogs,
  exportAuditLogsCsv,
};