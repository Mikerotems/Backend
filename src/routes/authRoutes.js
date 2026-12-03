const express = require("express");
<<<<<<< HEAD
const { signup, 
    login,
    refreshToken,
    forgotPassword,
    resetPassword,
    verifyEmail,
    googleAuth
 } = require("../controllers/authController");
=======
const {
  signup,
  login,
  forgotPassword,
  resetPassword,
  verifyEmail,
  googleAuth,
} = require("../controllers/authController");
>>>>>>> fd61c4be7d6294aa915a290b865c54279c4c57c7

const router = express.Router();
const {
  validateSignup,
  validateLogin,
  validateRefreshToken,
  validateEmail,
  validateResetPassword,
  validateVerification,
} = require("../middleware/requestValidation");

<<<<<<< HEAD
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
=======
// Signup & Signin routes
router.post("/signup", signup);
router.post("/login", login);
router.post("/sign-in", login);

// Password & verification routes
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/verify-email", verifyEmail);
>>>>>>> fd61c4be7d6294aa915a290b865c54279c4c57c7

// Google OAuth route
router.post("/google", googleAuth);

module.exports = router;