
const auditLogService = require("../services/auditLogService");

// Handle requests to retrieve all audit logs
exports.getAllAuditLogs = async (req, res, next) => {
  try {
    // Get the verified workspace ID from tenant middleware
    const workspaceId = req.tenant.workspaceId;

    if (!workspaceId) {
      return res.status(400).json({
        success: false,
        message: "Workspace ID is required",
      });
    }

    // Retrieve audit logs from the service
    const logs = await auditLogService.getAllAuditLogs(workspaceId);

    return res.status(200).json({
      success: true,
      message: "Audit logs retrieved successfully",
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};

// Handle requests to export audit logs as a CSV file
exports.exportAuditLogs = async (req, res, next) => {
  try {
    // Get the verified workspace ID from tenant middleware
    const workspaceId = req.tenant.workspaceId;

    if (!workspaceId) {
      return res.status(400).json({
        success: false,
        message: "Workspace ID is required",
      });
    }

    // Retrieve audit logs and convert them into CSV format
    const logs = await auditLogService.getAllAuditLogs(workspaceId);
    const csv = auditLogService.convertToCsv(logs);

    // Set response headers to download the CSV file
    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="audit-logs.csv"'
    );

    return res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};
