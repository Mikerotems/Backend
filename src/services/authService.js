
const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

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
    forgotPasswordUser,
    resetPasswordUser,
    verifyEmailUser
     };
