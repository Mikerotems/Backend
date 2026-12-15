const { 
  createOnboardingTask, 
  updateOnboardingTask,
  getAllOnboardingTasks,
  assignOnboardingTask,
} = require("../services/onboardingService");

// Create onboarding task
async function createTask(req, res, next) {
  try {
    const workspaceId = req.tenant.workspaceId;

    const task = await createOnboardingTask(workspaceId, req.body);

    return res.status(201).json({
      success: true,
      message: "Onboarding task created successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

// Update onboarding task
async function updateTask(req, res, next) {
  try {
    const workspaceId = req.tenant.workspaceId;
    const taskId = req.params.id;

    const task = await updateOnboardingTask(
      workspaceId,
      taskId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Onboarding task updated successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
}


// Get all onboarding tasks
async function getAllTasks(req, res, next) {
  try {
    const workspaceId = req.tenant.workspaceId;

    const tasks = await getAllOnboardingTasks(workspaceId);

    return res.status(200).json({
      success: true,
      message: "Onboarding tasks retrieved successfully",
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
}

// Assign onboarding task
async function assignTask(req, res, next) {
  try {
    const workspaceId = req.tenant.workspaceId;
    const taskId = req.params.id;
    const { assignedToId } = req.body;

    const task = await assignOnboardingTask(
      workspaceId,
      taskId,
      assignedToId
    );

    return res.status(200).json({
      success: true,
      message: "Onboarding task assigned successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createTask,
  updateTask,
  getAllTasks,
  assignTask
};