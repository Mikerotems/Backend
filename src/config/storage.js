const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { S3Client, PutObjectCommand, GetObjectCommand, CreateBucketCommand, HeadBucketCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const logger = require("../utils/logger");

const DRIVER = process.env.STORAGE_DRIVER || "local";
const BUCKET_NAME = process.env.S3_BUCKET || "hr-documents";
const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "uploads");

let s3Client = null;

if (DRIVER === "s3") {
  s3Client = new S3Client({
    region: process.env.S3_REGION || "us-east-1",
    endpoint: process.env.S3_ENDPOINT || "http://localhost:9000",
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY || "minioadmin",
      secretAccessKey: process.env.S3_SECRET_KEY || "minioadminpassword",
    },
  });

  s3Client
    .send(new HeadBucketCommand({ Bucket: BUCKET_NAME }))
    .catch(() => s3Client.send(new CreateBucketCommand({ Bucket: BUCKET_NAME })))
    .then(() => logger.info(`S3/MinIO storage ready (bucket: ${BUCKET_NAME})`))
    .catch((err) => logger.error("S3/MinIO initialization failed:", err.message));
} else {
  fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true });
  logger.info(`Local disk storage ready at: ${LOCAL_UPLOAD_DIR}`);
}

async function uploadFile({ workspaceId, originalName, buffer, mimeType }) {
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const fileKey = `${workspaceId}/${crypto.randomUUID()}-${safeName}`;

  if (DRIVER === "s3") {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: fileKey,
        Body: buffer,
        ContentType: mimeType,
      })
    );
  } else {
    const fullPath = path.join(LOCAL_UPLOAD_DIR, fileKey);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    await fs.promises.writeFile(fullPath, buffer);
  }

  return fileKey;
}

async function getFileDownloadUrl(fileKey) {
  if (DRIVER === "s3") {
    return getSignedUrl(
      s3Client,
      new GetObjectCommand({ Bucket: BUCKET_NAME, Key: fileKey }),
      { expiresIn: 900 }
    );
  }
  const baseUrl = process.env.APP_URL || `http://localhost:${process.env.PORT || 8080}`;
  return `${baseUrl}/uploads/${fileKey}`;
}

module.exports = { uploadFile, getFileDownloadUrl, LOCAL_UPLOAD_DIR };