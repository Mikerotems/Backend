const express = require("express");
const {
  signup,
  forgotPassword,
  resetPassword,
  googleAuth,
} = require("../controllers/authController");

const router = express.Router();
const {
  validateSignup,
  validateEmail,
  validateResetPassword,
} = require("../middleware/requestValidation");

router.post("/signup", validateSignup, signup);
router.post("/forgot-password", validateEmail, forgotPassword);
router.post("/reset-password", validateResetPassword, resetPassword);

// Google OAuth route
router.post("/google", googleAuth);

module.exports = router;