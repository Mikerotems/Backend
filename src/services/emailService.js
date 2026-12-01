const transporter = require("../config/email");

// Send an email verification token to the user
const sendVerificationEmail = async (email, token) => {
  const mailOptions = {
    from: '"HRStack" <no-reply@hrstack.com>',
    to: email,
    subject: "Verify your HRStack email",
    text: `Welcome to HRStack!

Please use the verification token below to verify your email address:

${token}

This token expires in 24 hours.`,
  };

  // Send the verification email
  return transporter.sendMail(mailOptions);
};

// Send a password-reset token to the user
const sendPasswordResetEmail = async (email, token) => {
  const mailOptions = {
    from: '"HRStack" <no-reply@hrstack.com>',
    to: email,
    subject: "Reset your HRStack password",
    text: `We received a request to reset your password.

Please use the password-reset token below:

${token}

This token expires in 15 minutes.

If you did not request a password reset, please ignore this email.`,
  };

  // Send the password-reset email
  return transporter.sendMail(mailOptions);
};

// Export both functions so the authentication service can use them
module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
};