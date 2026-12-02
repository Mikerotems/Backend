
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const prisma = require("./config/prisma");
const { env, validateEnv } = require("./config/env");
const logger = require("./utils/logger");
const errorHandler = require("./middleware/errorHandler");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

validateEnv();

const app = express();

app.use(express.json());

// Allow requests from local frontend and Google OAuth test pages
app.use(
  cors({
    origin: [
      "http://localhost:5500",
      "http://127.0.0.1:5500",
      "http://localhost:5173",
    ],
  })
);

app.use("/api/auth", authRoutes);
app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use("/employee", employeeRoutes);
app.use("/notifications", notificationRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "HRStack Backend API is running",
  });
});

// Must come after all routes
app.use(errorHandler);

async function startServer() {
  try {
    await prisma.$connect();
    logger.info("Database connected successfully");

    app.listen(env.port, () => {
      logger.info(`Server is running on port ${env.port}`);
    });
  } catch (error) {
    logger.error("Database connection failed", { error: error.message });
    process.exit(1);
  }
}

startServer();