const prisma = require("../config/prisma");

// Create a new onboarding task
async function createOnboardingTask(workspaceId, taskData) {
  const { employeeId, title, description } = taskData;

  // Check whether the employee exists in this workspace
  const employee = await prisma.employee.findFirst({
    where: {
      id: employeeId,
      workspaceId,
    },
  });

  if (!employee) {
    throw new Error("Employee not found in this workspace");
  }

  // Create the onboarding task
  const task = await prisma.onboardingTask.create({
    data: {
      workspaceId,
      employeeId,
      title,
      description,
    },
  });

  return task;
}


// Update an existing onboarding task
async function updateOnboardingTask(workspaceId, taskId, taskData) {
  // Check whether the task exists in this workspace
  const existingTask = await prisma.onboardingTask.findFirst({
    where: {
      id: taskId,
      workspaceId,
    },
  });

  if (!existingTask) {
    throw new Error("Onboarding task not found in this workspace");
  }

  // Update the onboarding task
  const updatedTask = await prisma.onboardingTask.update({
    where: {
      id: taskId,
    },
    data: taskData,
  });

  return updatedTask;
}


// Get all onboarding tasks in a workspace
async function getAllOnboardingTasks(workspaceId) {
  const tasks = await prisma.onboardingTask.findMany({
    where: {
      workspaceId,
    },
  });

  return tasks;
}


// Assign an onboarding task to a user
async function assignOnboardingTask(workspaceId, taskId, assignedToId) {
  // Check whether the task exists in this workspace
  const existingTask = await prisma.onboardingTask.findFirst({
    where: {
      id: taskId,
      workspaceId,
    },
  });

  if (!existingTask) {
    throw new Error("Onboarding task not found in this workspace");
  }

  // Check whether the assigned user belongs to this workspace
  const user = await prisma.workspaceMember.findFirst({
    where: {
      userId: assignedToId,
      workspaceId,
    },
  });

  if (!user) {
    throw new Error("User not found in this workspace");
  }

  // Assign the task to the user
  const updatedTask = await prisma.onboardingTask.update({
    where: {
      id: taskId,
    },
    data: {
      assignedToId,
    },
  });

  return updatedTask;
}


module.exports = {
  createOnboardingTask,
  updateOnboardingTask,
  getAllOnboardingTasks,
  assignOnboardingTask,
};