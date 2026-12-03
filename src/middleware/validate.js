const { validationResult } = require("express-validator");

// Used by express-validator rule chains (e.g., workspaceValidator.js)
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

// Used by existing routes: validateBody(["field1", "field2"])
const validateBody = (requiredFields = []) => {
  return (req, res, next) => {
    const body = req.body || {};
    const missing = requiredFields.filter(
      (field) => body[field] === undefined || body[field] === null || String(body[field]).trim() === ""
    );

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(", ")}`,
        missing,
      });
    }

    next();
  };
};

module.exports = { validate, validateBody };