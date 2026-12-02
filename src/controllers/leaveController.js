const prisma = require("../config/prisma");

function calculateNetLeaveDays(startDate, endDate, holidayDates) {
  let count = 0;
  const current = new Date(startDate);
  const end = new Date(endDate);
  const holidaySet = new Set(holidayDates.map((d) => new Date(d).toISOString().slice(0, 10)));

  while (current <= end) {
    const dayOfWeek = current.getDay();
    const isoDate = current.toISOString().slice(0, 10);
    if (dayOfWeek !== 0 && dayOfWeek !== 6 && !holidaySet.has(isoDate)) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  return count;
}

exports.requestLeave = async (req, res, next) => {
  try {
    const { type, startDate, endDate, reason } = req.body;

    const holidays = await prisma.holiday.findMany({
      where: {
        workspaceId: req.workspaceId,
        date: { gte: new Date(startDate), lte: new Date(endDate) },
      },
    });

    const netDays = calculateNetLeaveDays(
      startDate,
      endDate,
      holidays.map((h) => h.date)
    );

    const leave = await prisma.leaveRequest.create({
      data: {
        workspaceId: req.workspaceId,
        employeeId: req.user.employeeId,
        type,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        days: netDays,
        reason,
        status: "PENDING",
      },
    });

    res.status(201).json({ success: true, data: leave });
  } catch (error) {
    next(error);
  }
};

exports.getLeaveRequests = async (req, res, next) => {
  try {
    const leaves = await prisma.leaveRequest.findMany({
      where: { workspaceId: req.workspaceId },
      include: { employee: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: leaves });
  } catch (error) {
    next(error);
  }
};

exports.decideLeave = async (req, res, next) => {
  try {
    const { status } = req.body;
    const updated = await prisma.leaveRequest.update({
      where: { id: req.params.id },
      data: { status, reviewedById: req.user.id, reviewedAt: new Date() },
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};