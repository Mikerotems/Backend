const express = require("express");
const {
  signup,
  login,
  forgotPassword,
  resetPassword,
  verifyEmail,
  googleAuth,
} = require("../controllers/authController");

const router = express.Router();

// Signup & Signin routes
router.post("/signup", signup);
router.post("/login", login);
router.post("/sign-in", login);

// Password & verification routes
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/verify-email", verifyEmail);

// Google OAuth route
router.post("/google", googleAuth);

module.exports = router;