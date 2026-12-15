const { initiateOffboarding } = require("../services/offboardingService");

// Initiate employee offboarding
async function initiateOffboardingController(req, res, next) {
  try {
    const workspaceId = req.tenant.workspaceId;
    const { employeeId } = req.body;

    const offboarding = await initiateOffboarding(workspaceId, employeeId);

    return res.status(201).json({
      success: true,
      message: "Offboarding initiated successfully",
      data: offboarding,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  initiateOffboardingController,
};