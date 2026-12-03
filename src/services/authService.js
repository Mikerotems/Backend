
const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const { 
  sendVerificationEmail,
  sendPasswordResetEmail
   } = require("./emailService");

// Handles the business logic for creating a new user
const signupUser = async (email, password) => {
  // Convert email to lowercase and remove extra spaces
  const normalizedEmail = email.toLowerCase().trim();

  // Check if the email already exists in the database
  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    const error = new Error("User already exists");
    error.statusCode = 409;
    throw error;
  }

  // Hash the user's password before saving it
  const hashedPassword = await bcrypt.hash(password, 10);

  // Generate a secure email verification token
const verificationToken = crypto.randomBytes(32).toString("hex");


// Hash the verification token before saving it
const hashedVerificationToken = crypto
  .createHash("sha256")
  .update(verificationToken)
  .digest("hex");

// Set the verification token to expire after 24 hours
const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

  // Save the new user in the database
  const user = await prisma.user.create({
   data: {
  email: normalizedEmail,
  password: hashedPassword,
  verificationToken: hashedVerificationToken,
  verificationTokenExpiry: verificationTokenExpiry,
},
    select: {
      id: true,
      email: true,
      isEmailVerified: true,
      createdAt: true,
    },
  });

    // Send the verification email after creating the user
  await sendVerificationEmail(normalizedEmail, verificationToken);

  return user;
};
const loginUser = async (email, password) => {
  // Convert email to lowercase and remove extra spaces
  const normalizedEmail = email.toLowerCase().trim();

  // Find the user by their email
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  // If the user does not exist, throw an error
  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // Check if the provided password matches the hashed password in the database
  const isMatch = await bcrypt.compare(password, user.password);

  // If the passwords do not match, throw an error
  if (!isMatch) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // If the email is not verified, throw an error
  if (!user.isEmailVerified) {
    const error = new Error("Please verify your email before logging in");
    error.statusCode = 401;
    throw error;
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT secret is not configured");
  }

  const accessToken = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRY || "15m" }
  );
  const refreshToken = crypto.randomBytes(64).toString("hex");
  const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

  await prisma.refreshToken.create({
    data: {
      tokenHash: refreshTokenHash,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return {
    token: accessToken,
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
    },
  };
};

const refreshAuthToken = async (refreshToken) => {
  if (!refreshToken) {
    const error = new Error("Refresh token is required");
    error.statusCode = 400;
    throw error;
  }
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT secret is not configured");
  }

  const tokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
  const storedToken = await prisma.refreshToken.findFirst({
    where: {
      tokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    include: { user: true },
  });

  if (!storedToken) {
    const error = new Error("Invalid or expired refresh token");
    error.statusCode = 401;
    throw error;
  }

  await prisma.refreshToken.update({
    where: { id: storedToken.id },
    data: { revokedAt: new Date() },
  });

  const accessToken = jwt.sign(
    { id: storedToken.user.id, email: storedToken.user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRY || "15m" }
  );
  const newRefreshToken = crypto.randomBytes(64).toString("hex");
  const newRefreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex");

  await prisma.refreshToken.create({
    data: {
      tokenHash: newRefreshTokenHash,
      userId: storedToken.user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return {
    token: accessToken,
    accessToken,
    refreshToken: newRefreshToken,
  };
};

// Handles the business logic for requesting a password reset
const forgotPasswordUser = async (email) => {
  // Convert email to lowercase and remove extra spaces
  const normalizedEmail = email.toLowerCase().trim();

  // Check if the email exists in the database
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  // If the user does not exist, stop here
  if (!user) {
    return null;
  }

  // Generate a secure random password-reset token
  const resetToken = crypto.randomBytes(32).toString("hex");

  // Hash the token before saving it in the database
  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  // Set the token to expire after 15 minutes
  const resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000);

  // Save the hashed token and expiry time
  await prisma.user.update({
    where: { email: normalizedEmail },
    data: {
      resetPasswordToken: hashedToken,
      resetPasswordExpiry: resetTokenExpiry,
    },
  });

   // Send the password-reset email to the user
  await sendPasswordResetEmail(normalizedEmail, resetToken);

  return true;
};

// Handles the business logic for resetting a user's password
const resetPasswordUser = async (token, newPassword) => {
  // Hash the token to compare it with the token stored in the database
  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  // Find the user with the matching reset token
  const user = await prisma.user.findFirst({
    where: {
      resetPasswordToken: hashedToken,
      resetPasswordExpiry: {
        gt: new Date(),
      },
    },
  });

  // Check if the token is invalid or expired
  if (!user) {
    const error = new Error("Invalid or expired password reset token");
    error.statusCode = 400;
    throw error;
  }

  // Hash the user's new password before saving it
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update the password and clear the reset token
  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpiry: null,
    },
  });

  return true;
};

// Handles the business logic for verifying a user's email
const verifyEmailUser = async (token) => {
  // Hash the token received from the user
  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  // Find the user with the matching token that has not expired
  const user = await prisma.user.findFirst({
    where: {
      verificationToken: hashedToken,
      verificationTokenExpiry: {
        gt: new Date(),
      },
    },
  });

  // Check if the token is invalid or expired
  if (!user) {
    const error = new Error("Invalid or expired verification token");
    error.statusCode = 400;
    throw error;
  }

  // Mark the user's email as verified and clear the token
  await prisma.user.update({
    where: { id: user.id },
    data: {
      isEmailVerified: true,
      verificationToken: null,
      verificationTokenExpiry: null,
    },
  });

  return true;
};

module.exports = { 
    signupUser,
    loginUser,
    refreshAuthToken,
    forgotPasswordUser,
    resetPasswordUser,
    verifyEmailUser
     };
