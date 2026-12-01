
const express = require("express");
const { signup, 
    forgotPassword,
    resetPassword,
    verifyEmail,
    googleAuth
 } = require("../controllers/authController");

const router = express.Router();

// Signup route
router.post("/signup", signup);

// Forgot password route
router.post("/forgot-password", forgotPassword);

// Reset password route
router.post("/reset-password", resetPassword);

// Email verification route
router.post("/verify-email", verifyEmail);

// Google OAuth route
router.post("/google", googleAuth);

module.exports = router;
