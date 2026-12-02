const prisma = require("../config/prisma");
const { uploadFile, getFileDownloadUrl } = require("../config/storage");

exports.uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const fileKey = await uploadFile({
      workspaceId: req.workspaceId,
      originalName: req.file.originalname,
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
    });

    const document = await prisma.document.create({
      data: {
        workspaceId: req.workspaceId,
        uploadedById: req.user.id,
        title: req.body.title || req.file.originalname,
        category: req.body.category || "GENERAL",
        fileKey,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
      },
    });

    res.status(201).json({ success: true, data: document });
  } catch (error) {
    next(error);
  }
};

exports.getDocuments = async (req, res, next) => {
  try {
    const documents = await prisma.document.findMany({
      where: { workspaceId: req.workspaceId },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: documents });
  } catch (error) {
    next(error);
  }
};

exports.getDocumentDownloadUrl = async (req, res, next) => {
  try {
    const doc = await prisma.document.findFirst({
      where: { id: req.params.id, workspaceId: req.workspaceId },
    });

    if (!doc) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }

    const url = await getFileDownloadUrl(doc.fileKey);
    res.json({ success: true, url });
  } catch (error) {
    next(error);
  }
};