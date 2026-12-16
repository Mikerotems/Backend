
const {
  PutObjectCommand,
  GetObjectCommand,
} = require("@aws-sdk/client-s3");

const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const prisma = require("../config/prisma");
const { s3Client, bucketName } = require("../config/storage");

// Upload an onboarding document
async function uploadOnboardingDocument(workspaceId, documentData, file) {
  const { employeeId, title } = documentData;

  // Check whether the employee exists in this workspace
  if (employeeId) {
    const employee = await prisma.employee.findFirst({
      where: {
        id: employeeId,
        workspaceId,
      },
    });

    if (!employee) {
      throw new Error("Employee not found in this workspace");
    }
  }

  // Create a unique file key
  const fileKey = `${workspaceId}/${Date.now()}-${file.originalname}`;

  // Upload the file to storage
  await s3Client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: fileKey,
      Body: file.buffer,
      ContentType: file.mimetype,
    })
  );

  // Save document information in the database
  const document = await prisma.document.create({
    data: {
      workspaceId,
      employeeId: employeeId || null,
      title,
      fileKey,
      mimeType: file.mimetype,
    },
  });

  return document;
}

// Get an onboarding document by ID
async function getOnboardingDocumentById(workspaceId, documentId) {
  // Find the document in this workspace
  const document = await prisma.document.findFirst({
    where: {
      id: documentId,
      workspaceId,
    },
  });

  if (!document) {
    throw new Error("Document not found in this workspace");
  }

  // Generate a signed URL for viewing the document
  const signedUrl = await getSignedUrl(
    s3Client,
    new GetObjectCommand({
      Bucket: bucketName,
      Key: document.fileKey,
    }),
    { expiresIn: 300 }
  );

  return {
    id: document.id,
    title: document.title,
    employeeId: document.employeeId,
    mimeType: document.mimeType,
    createdAt: document.createdAt,
    signedUrl,
  };
}

module.exports = {
  uploadOnboardingDocument,
  getOnboardingDocumentById,
};
