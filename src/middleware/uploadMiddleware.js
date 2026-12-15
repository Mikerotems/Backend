const multer = require("multer");

// Store uploaded files in memory
const storage = multer.memoryStorage();

// Configure file upload
const upload = multer({
  storage,
});

module.exports = upload;