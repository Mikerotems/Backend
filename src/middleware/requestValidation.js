const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateFields = (requiredFields) => (req, res, next) => {
  for (const field of requiredFields) {
    if (typeof req.body[field] !== "string" || !req.body[field].trim()) {
      return res.status(400).json({ message: `${field} is required` });
    }
  }
  next();
};

const validateEmail = (req, res, next) => {
  if (typeof req.body.email !== "string" || !emailPattern.test(req.body.email.trim())) {
    return res.status(400).json({ message: "A valid email is required" });
  }
  next();
};

const validateSignup = (req, res, next) => {
  if (typeof req.body.email !== "string" || !emailPattern.test(req.body.email.trim())) {
    return res.status(400).json({ message: "A valid email is required" });
  }
  if (typeof req.body.password !== "string" || req.body.password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }
  next();
};

const validateLogin = (req, res, next) => {
  if (typeof req.body.email !== "string" || !emailPattern.test(req.body.email.trim())) {
    return res.status(400).json({ message: "A valid email is required" });
  }
  if (typeof req.body.password !== "string" || !req.body.password) {
    return res.status(400).json({ message: "Password is required" });
  }
  next();
};

const validateRefreshToken = validateFields(["refreshToken"]);
const validateResetPassword = (req, res, next) => {
  if (typeof req.body.token !== "string" || !req.body.token.trim()) {
    return res.status(400).json({ message: "Reset token is required" });
  }
  if (typeof req.body.newPassword !== "string" || req.body.newPassword.length < 8) {
    return res.status(400).json({ message: "New password must be at least 8 characters" });
  }
  next();
};
const validateVerification = validateFields(["token"]);

const validateOnboardingTask = (req, res, next) => {
  const { employeeId, title, description } = req.body;

  if (typeof employeeId !== "string" || !employeeId.trim()) {
    return res.status(400).json({
      message: "Employee ID is required",
    });
  }

  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({
      message: "Task title is required",
    });
  }

  if (description !== undefined && typeof description !== "string") {
    return res.status(400).json({
      message: "Description must be a string",
    });
  }

  next();
};

// Validate employee ID for offboarding
const validateOffboarding = (req, res, next) => {
  const { employeeId } = req.body;

  if (typeof employeeId !== "string" || !employeeId.trim()) {
    return res.status(400).json({
      message: "Employee ID is required",
    });
  }

  next();
};


// Validate onboarding task updates
const validateUpdateOnboardingTask = (req, res, next) => {
  const { title, description, status } = req.body;

  // Check that at least one field is provided
  if (
    title === undefined &&
    description === undefined &&
    status === undefined
  ) {
    return res.status(400).json({
      message: "Provide at least one field to update",
    });
  }

  // Validate title
  if (title !== undefined && (typeof title !== "string" || !title.trim())) {
    return res.status(400).json({
      message: "Task title must be a non-empty string",
    });
  }

  // Validate description
  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    return res.status(400).json({
      message: "Description must be a string",
    });
  }

  // Validate status
  const allowedStatuses = ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"];

  if (status !== undefined && !allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid onboarding task status",
    });
  }

  next();
};


// Validate onboarding task assignment
const validateAssignOnboardingTask = (req, res, next) => {
  const { assignedToId } = req.body;

  if (typeof assignedToId !== "string" || !assignedToId.trim()) {
    return res.status(400).json({
      message: "Assigned user ID is required",
    });
  }

  next();
};


module.exports = {
  validateFields,
  validateEmail,
  validateSignup,
  validateLogin,
  validateRefreshToken,
  validateResetPassword,
  validateVerification,
  validateOnboardingTask,
  validateOffboarding,
  validateUpdateOnboardingTask,
  validateAssignOnboardingTask,
};
