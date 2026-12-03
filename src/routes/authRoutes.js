
const express = require("express");
const { signup, 
    login,
    refreshToken,
    forgotPassword,
    resetPassword,
    verifyEmail,
    googleAuth
 } = require("../controllers/authController");

const router = express.Router();
const {
  validateSignup,
  validateLogin,
  validateRefreshToken,
  validateEmail,
  validateResetPassword,
  validateVerification,
} = require("../middleware/requestValidation");

// Signup route
router.post("/signup", validateSignup, signup);

// Login route
router.post("/login", validateLogin, login);

// Refresh access token route
router.post("/refresh-token", validateRefreshToken, refreshToken);

// Forgot password route
router.post("/forgot-password", validateEmail, forgotPassword);

// Reset password route
router.post("/reset-password", validateResetPassword, resetPassword);

// Email verification route
router.post("/verify-email", validateVerification, verifyEmail);

// Google OAuth route
router.post("/google", googleAuth);

module.exports = router;
