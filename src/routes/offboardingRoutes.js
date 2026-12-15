const express = require("express");

const { authenticateUser } = require("../middleware/authMiddleware");
const { resolveTenantContext } = require("../middleware/tenantContext");
const { validateOffboarding } = require("../middleware/requestValidation");
const {
  initiateOffboardingController,
} = require("../controllers/offboardingController");

const router = express.Router();

// Initiate employee offboarding
router.post(
  "/",
  authenticateUser,
  resolveTenantContext,
  validateOffboarding,
  initiateOffboardingController
);

module.exports = router;