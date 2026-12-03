const prisma = require("../config/prisma");

function ensureEmployee(req, res) {
  if (!req.employee) {
    res.status(404).json({ error: "Employee profile not found for this user", code: "EMPLOYEE_NOT_FOUND" });
    return false;
  }
  return true;
}

async function clockIn(req, res, next) {
  try {
    if (!ensureEmployee(req, res)) return;

    const openShift = await prisma.attendanceLog.findFirst({
      where: {
        workspaceId: req.auth.workspaceId,
        employeeId: req.employee.id,
        clockOutAt: null,
      },
    });
    if (openShift) {
      return res.status(409).json({ error: "Already clocked in", code: "ALREADY_CLOCKED_IN", log: openShift });
    }

    const log = await prisma.attendanceLog.create({
      data: {
        workspaceId: req.auth.workspaceId,
        employeeId: req.employee.id,
        clockInAt: new Date(),
        locationTag: req.body.locationTag || "Office / Remote",
        workMode: req.body.workMode || req.employee.workMode,
      },
    });

    return res.status(201).json({ log });
  } catch (err) {
    return next(err);
  }
}

async function clockOut(req, res, next) {
  try {
    if (!ensureEmployee(req, res)) return;

    const openShift = await prisma.attendanceLog.findFirst({
      where: {
        workspaceId: req.auth.workspaceId,
        employeeId: req.employee.id,
        clockOutAt: null,
      },
      orderBy: { clockInAt: "desc" },
    });

    if (!openShift) {
      return res.status(400).json({ error: "No active clock-in session found", code: "NOT_CLOCKED_IN" });
    }

    const now = new Date();
    const hours = Number(((now - new Date(openShift.clockInAt)) / 3600000).toFixed(2));

    const updated = await prisma.attendanceLog.update({
      where: { id: openShift.id },
      data: {
        clockOutAt: now,
        sessionHours: hours,
      },
    });

    return res.status(200).json({ log: updated });
  } catch (err) {
    return next(err);
  }
}

async function getAttendanceHistory(req, res, next) {
  try {
    if (!ensureEmployee(req, res)) return;

    const logs = await prisma.attendanceLog.findMany({
      where: {
        workspaceId: req.auth.workspaceId,
        employeeId: req.employee.id,
      },
      orderBy: { clockInAt: "desc" },
      take: 60,
    });

    return res.status(200).json({ logs });
  } catch (err) {
    return next(err);
  }
}

async function getAttendanceSummary(req, res, next) {
  try {
    if (!ensureEmployee(req, res)) return;

    const logs = await prisma.attendanceLog.findMany({
      where: {
        workspaceId: req.auth.workspaceId,
        employeeId: req.employee.id,
      },
    });

    const daysLogged = logs.length;
    const remoteCount = logs.filter((l) => l.workMode === "REMOTE").length;
    const inOfficeCount = logs.filter((l) => l.workMode === "IN_OFFICE").length;

    return res.status(200).json({
      daysLogged,
      punctualityRate: daysLogged > 0 ? 95 : 0,
      distribution: {
        remote: remoteCount,
        inOffice: inOfficeCount,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function listRequests(req, res, next) {
  try {
    if (!ensureEmployee(req, res)) return;

    const requests = await prisma.helpdeskRequest.findMany({
      where: {
        workspaceId: req.auth.workspaceId,
        employeeId: req.employee.id,
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ requests });
  } catch (err) {
    return next(err);
  }
}

async function createRequest(req, res, next) {
  try {
    if (!ensureEmployee(req, res)) return;

    const { type, urgency, subject, details } = req.body;
    const request = await prisma.helpdeskRequest.create({
      data: {
        workspaceId: req.auth.workspaceId,
        employeeId: req.employee.id,
        type,
        urgency: urgency || "MEDIUM",
        subject,
        details: details || "",
        status: "PENDING",
      },
    });

    return res.status(201).json({ request });
  } catch (err) {
    return next(err);
  }
}

async function cancelRequest(req, res, next) {
  try {
    if (!ensureEmployee(req, res)) return;

    const existing = await prisma.helpdeskRequest.findFirst({
      where: {
        id: req.params.id,
        workspaceId: req.auth.workspaceId,
        employeeId: req.employee.id,
      },
    });

    if (!existing) {
      return res.status(404).json({ error: "Request not found", code: "NOT_FOUND" });
    }

    const updated = await prisma.helpdeskRequest.update({
      where: { id: existing.id },
      data: { status: "CANCELLED" },
    });

    return res.status(200).json({ request: updated });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  clockIn,
  clockOut,
  getAttendanceHistory,
  getAttendanceSummary,
  listRequests,
  createRequest,
  cancelRequest,
};