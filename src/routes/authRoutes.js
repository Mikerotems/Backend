
const express = require("express");
const { signup, 
    forgotPassword,
    resetPassword,
    verifyEmail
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


module.exports = router;
