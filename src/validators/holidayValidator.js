const { z } = require("zod");
const { AppError } = require("../middleware/errorHandler");

const createHolidaySchema = z
  .object({
    name: z.string().trim().min(2, "Holiday name must be at least 2 characters").max(120).optional(),
    title: z.string().trim().min(2, "Holiday title must be at least 2 characters").max(120).optional(),
    date: z
      .string()
      .trim()
      .refine((val) => !Number.isNaN(Date.parse(val)), "A valid ISO date (YYYY-MM-DD) is required"),
    type: z.enum(["STATUTORY", "CUSTOM"]).optional().default("CUSTOM"),
    description: z.string().trim().max(500).optional(),
    isRecurring: z.boolean().optional().default(false),
  })
  .refine((data) => Boolean(data.name || data.title), {
    message: "Holiday name is required",
    path: ["name"],
  });

const listHolidaysQuerySchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  type: z.enum(["STATUTORY", "CUSTOM"]).optional(),
});

const holidayIdParamSchema = z.object({
  id: z.string().uuid("Invalid holiday ID format"),
});

function formatZodIssues(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join(".") || "(root)",
    message: issue.message,
  }));
}

function validateCreateHoliday(req, _res, next) {
  const result = createHolidaySchema.safeParse(req.body);
  if (!result.success) {
    return next(new AppError("Holiday validation failed", 400, "VALIDATION_ERROR", formatZodIssues(result.error)));
  }

  req.validatedBody = {
    name: result.data.name || result.data.title,
    date: result.data.date,
    type: result.data.type,
    description: result.data.description || null,
    isRecurring: result.data.isRecurring,
  };
  return next();
}

function validateListHolidaysQuery(req, _res, next) {
  const result = listHolidaysQuerySchema.safeParse(req.query);
  if (!result.success) {
    return next(new AppError("Invalid query parameters", 400, "VALIDATION_ERROR", formatZodIssues(result.error)));
  }
  req.validatedQuery = result.data;
  return next();
}

function validateHolidayIdParam(req, _res, next) {
  const result = holidayIdParamSchema.safeParse(req.params);
  if (!result.success) {
    return next(new AppError("Invalid holiday ID", 400, "VALIDATION_ERROR", formatZodIssues(result.error)));
  }
  return next();
}

module.exports = {
  validateCreateHoliday,
  validateListHolidaysQuery,
  validateHolidayIdParam,
};