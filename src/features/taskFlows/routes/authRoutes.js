const express = require("express");
const {
  validateLogin,
  validateRefreshToken,
  validateVerification,
} = require("../middleware/requestValidation");
const { verifyEmail } = require("../controllers/verifyEmailController");
const { login } = require("../../../controllers/loginController");
const { refreshToken } = require("../../../controllers/refreshtoken");

const router = express.Router();

router.post("/login", validateLogin, login);
router.post("/sign-in", validateLogin, login);
router.post("/refresh-token", validateRefreshToken, refreshToken);
router.post("/verify-email", validateVerification, verifyEmail);

module.exports = router;
