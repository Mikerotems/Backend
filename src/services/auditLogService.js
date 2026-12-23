
const prisma = require("../config/prisma");

// Get all audit logs belonging to a workspace
async function getAllAuditLogs(workspaceId) {
  return prisma.$queryRaw`
    SELECT
      "id",
      "workspaceId",
      "userId",
      "action",
      "resource",
      "resourceId",
      "details",
      "createdAt"
    FROM "AuditLog"
    WHERE "workspaceId" = ${workspaceId}
    ORDER BY "createdAt" DESC
  `;
}

// Escape CSV values to handle commas, quotes and special characters
function escapeCsv(value) {
  if (value === null || value === undefined) {
    return "";
  }

  const text = value instanceof Date
    ? value.toISOString()
    : typeof value === "object"
      ? JSON.stringify(value)
      : String(value);

  return `"${text.replace(/"/g, '""')}"`;
}

// Convert audit log records into CSV format
function convertToCsv(logs) {
  const headers = [
    "id",
    "workspaceId",
    "userId",
    "action",
    "resource",
    "resourceId",
    "details",
    "createdAt",
  ];

  // Convert each audit log into a CSV row
  const rows = logs.map((log) =>
    headers.map((header) => escapeCsv(log[header])).join(",")
  );

  // Combine the headers and rows into one CSV string
  return [headers.join(","), ...rows].join("\n");
}

// Export the service functions for use in the controller
module.exports = {
  getAllAuditLogs,
  convertToCsv,
};
