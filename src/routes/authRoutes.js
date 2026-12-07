const express = require("express");
const {
  signup,
  forgotPassword,
  resetPassword,
  verifyEmail,
  googleAuth,
} = require("../controllers/authController");
const { login } = require("../controllers/loginController");
const { refreshToken } = require("../controllers/refreshtoken");

const router = express.Router();
const {
  validateSignup,
  validateLogin,
  validateRefreshToken,
  validateEmail,
  validateResetPassword,
  validateVerification,
} = require("../middleware/requestValidation");

router.post("/signup", validateSignup, signup);
router.post("/login", validateLogin, login);
router.post("/refresh-token", validateRefreshToken, refreshToken);
router.post("/forgot-password", validateEmail, forgotPassword);
router.post("/reset-password", validateResetPassword, resetPassword);
router.post("/verify-email", validateVerification, verifyEmail);

// Google OAuth route
router.post("/google", googleAuth);

module.exports = router;