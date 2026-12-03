const express = require("express");
<<<<<<< HEAD
const { checkSlug, create } = require("../controllers/workspaceController");

const router = express.Router();

router.get("/slug/:slug", checkSlug);
router.post("/", create);

module.exports = router;
=======
const workspaceController = require("../controllers/workspaceController");
const {
  validateUpdateWorkspace,
  validateCreateRole,
  validateCreateInvite,
  validateAcceptInvite,
  validateIdParam,
  validateCreateEmployee,
  validateUpdateEmployee,
  validateToggleOnboarding,
  validateSubmitCheckIn,
  validateCreateSurvey,
  validateSubmitSurveyResponse,
} = require("../validators/workspaceValidator");

const router = express.Router();

// Workspace settings
router.get("/", workspaceController.getWorkspace);
router.patch("/", validateUpdateWorkspace, workspaceController.updateWorkspace);

// Roles
router.get("/roles", workspaceController.getRoles);
router.post("/roles", validateCreateRole, workspaceController.createRole);

// Invites
router.get("/invites", workspaceController.getInvites);
router.post("/invites", validateCreateInvite, workspaceController.createInvite);
router.post("/invites/accept", validateAcceptInvite, workspaceController.acceptInvite);
router.delete("/invites/:id", validateIdParam, workspaceController.revokeInvite);

// Employees
router.get("/employees", workspaceController.getEmployees);
router.post("/employees", validateCreateEmployee, workspaceController.createEmployee);
router.patch("/employees/:id", validateUpdateEmployee, workspaceController.updateEmployee);

// Onboarding
router.get("/onboarding", workspaceController.getOnboardingTasks);
router.patch("/onboarding/:id", validateToggleOnboarding, workspaceController.toggleOnboardingTask);

// Check-ins
router.get("/check-ins", workspaceController.getCheckIns);
router.post("/check-ins", validateSubmitCheckIn, workspaceController.submitCheckIn);

// Pulse Surveys
router.get("/surveys", workspaceController.getSurveys);
router.post("/surveys", validateCreateSurvey, workspaceController.createSurvey);
router.post("/surveys/:id/responses", validateSubmitSurveyResponse, workspaceController.submitSurveyResponse);

module.exports = router;
>>>>>>> fd61c4be7d6294aa915a290b865c54279c4c57c7
