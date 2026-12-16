
const express = require("express");

const {
  validateSignup,
  validateLogin,
  validateRefreshToken,
  validateEmail,
  validateResetPassword,
  validateVerification,
  validateSignup,
  validateEmail,
  validateResetPassword,
} = require("../middleware/requestValidation");

const {
  signup,
  login,
  forgotPassword,
  resetPassword,
  verifyEmail,
  googleAuth,
} = require("../controllers/authController");

const { refreshToken } = require("../controllers/refreshToken");

const router = express.Router();

// Signup
router.post("/signup", validateSignup, signup);

// Login
router.post("/login", validateLogin, login);

// Refresh token
// Signup route
router.post("/signup", validateSignup, signup);

// Login route
router.post("/login", validateLogin, login);

// Refresh token route
router.post("/refresh-token", validateRefreshToken, refreshToken);

// Forgot password
router.post("/forgot-password", validateEmail, forgotPassword);

// Reset password
router.post("/reset-password", validateResetPassword, resetPassword);

// Email verification
router.post("/verify-email", validateVerification, verifyEmail);

// Google OAuth
router.post("/google", googleAuth);

module.exports = router;
