const express = require("express");
const multer = require("multer");
const documentController = require("../controllers/documentController");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.get("/", documentController.getDocuments);
router.post("/", upload.single("file"), documentController.uploadDocument);
router.get("/:id/download", documentController.getDocumentDownloadUrl);

module.exports = router;