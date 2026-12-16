
const {
  uploadOnboardingDocument,
  getOnboardingDocumentById,
} = require("../services/documentService");

// Upload onboarding document
async function uploadDocument(req, res, next) {
  try {
    const workspaceId = req.tenant.workspaceId;

    // Check whether a file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a document",
      });
    }

    const document = await uploadOnboardingDocument(
      workspaceId,
      req.body,
      req.file
    );

    return res.status(201).json({
      success: true,
      message: "Document uploaded successfully",
      data: document,
    });
  } catch (error) {
    next(error);
  }
}

// Get an onboarding document by ID
async function getDocumentById(req, res, next) {
  try {
    const workspaceId = req.tenant.workspaceId;
    const documentId = req.params.id;

    const document = await getOnboardingDocumentById(
      workspaceId,
      documentId
    );

    return res.status(200).json({
      success: true,
      message: "Document retrieved successfully",
      data: document,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  uploadDocument,
  getDocumentById,
};
