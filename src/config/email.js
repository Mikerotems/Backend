const nodemailer = require("nodemailer");

// Create the connection to the SMTP email server
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: false, // Use STARTTLS on port 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Export the transporter so other files can use it to send emails
module.exports = transporter;