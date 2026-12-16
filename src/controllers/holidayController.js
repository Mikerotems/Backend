const prisma = require("../config/prisma");
const { AppError } = require("../middleware/errorHandler");

function toUtcDateOnly(dateInput) {
  const isoDay = new Date(dateInput).toISOString().slice(0, 10);
  return new Date(`${isoDay}T00:00:00.000Z`);
}

function formatHoliday(record) {
  return {
    id: record.id,
    workspaceId: record.workspaceId,
    name: record.name,
    date: record.date.toISOString().slice(0, 10),
    type: record.type,
    description: record.description,
    isRecurring: record.isRecurring,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

async function getHolidays(req, res, next) {
  try {
    const { workspaceId } = req.tenant;
    const { year, type } = req.validatedQuery || {};

    const where = { workspaceId };
    if (type) {
      where.type = type;
    }
    if (year) {
      where.date = {
        gte: new Date(Date.UTC(year, 0, 1)),
        lt: new Date(Date.UTC(year + 1, 0, 1)),
      };
    }

    const holidays = await prisma.withTenant(workspaceId, (tx) =>
      tx.holiday.findMany({
        where,
        orderBy: { date: "asc" },
      })
    );

    const formatted = holidays.map(formatHoliday);

    const todayUtc = toUtcDateOnly(new Date());
    const nextRecord = holidays.find((h) => h.date.getTime() >= todayUtc.getTime()) || null;
    const upcomingHoliday = nextRecord
      ? {
          ...formatHoliday(nextRecord),
          daysUntil: Math.round((nextRecord.date.getTime() - todayUtc.getTime()) / 86400000),
        }
      : null;

    return res.status(200).json({
      success: true,
      count: formatted.length,
      upcomingHoliday,
      data: formatted,
    });
  } catch (error) {
    return next(error);
  }
}

async function createHoliday(req, res, next) {
  try {
    const { workspaceId } = req.tenant;
    const { name, date, type, description, isRecurring } = req.validatedBody;
    const normalizedDate = toUtcDateOnly(date);

    const created = await prisma.withTenant(workspaceId, (tx) =>
      tx.holiday.create({
        data: {
          workspaceId,
          name,
          date: normalizedDate,
          type,
          description,
          isRecurring,
        },
      })
    );

    return res.status(201).json({
      success: true,
      message: "Holiday created successfully",
      data: formatHoliday(created),
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteHoliday(req, res, next) {
  try {
    const { workspaceId } = req.tenant;
    const { id } = req.params;

    const deletedId = await prisma.withTenant(workspaceId, async (tx) => {
      const existing = await tx.holiday.findFirst({
        where: { id, workspaceId },
        select: { id: true },
      });

      if (!existing) {
        throw new AppError("Holiday not found in this workspace", 404, "HOLIDAY_NOT_FOUND");
      }

      await tx.holiday.delete({
        where: { id: existing.id },
      });

      return existing.id;
    });

    return res.status(200).json({
      success: true,
      message: "Holiday deleted successfully",
      data: { id: deletedId },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getHolidays,
  createHoliday,
  deleteHoliday,
};
