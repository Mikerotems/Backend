const express = require("express");

const { authenticateUser } = require("../middleware/authMiddleware");
const { resolveTenantContext } = require("../middleware/tenantContext");
const {
  uploadDocument,
  getDocumentById,
} = require("../controllers/documentController");
const upload = require("../middleware/uploadMiddleware");


const {
  validateOnboardingTask,
  validateUpdateOnboardingTask,
  validateAssignOnboardingTask
} = require("../middleware/requestValidation");

const {
  createTask,
  updateTask,
  getAllTasks,
  assignTask
} = require("../controllers/onboardingController");

const router = express.Router();

// Create onboarding task
router.post(
  "/tasks",
  authenticateUser,
  resolveTenantContext,
  validateOnboardingTask,
  createTask
);

// Update onboarding task
router.patch(
  "/tasks/:id",
  authenticateUser,
  resolveTenantContext,
  validateUpdateOnboardingTask,
  updateTask
);

// View all onboarding tasks
router.get(
  "/tasks",
  authenticateUser,
  resolveTenantContext,
  getAllTasks
);

// Assign onboarding task
router.patch(
  "/tasks/:id/assign",
  authenticateUser,
  resolveTenantContext,
  validateAssignOnboardingTask,
  assignTask
);

// Upload onboarding document
router.post(
  "/documents",
  authenticateUser,
  resolveTenantContext,
  upload.single("file"),
  uploadDocument
);

// View onboarding document by ID
router.get(
  "/documents/:id",
  authenticateUser,
  resolveTenantContext,
  getDocumentById
);

module.exports = router;