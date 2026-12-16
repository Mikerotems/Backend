const prisma = require("../config/prisma");

// Initiate offboarding for an employee
async function initiateOffboarding(workspaceId, employeeId) {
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

  // Create an offboarding record
  const offboarding = await prisma.offboarding.create({
    data: {
      workspaceId,
      employeeId,
    },
  });

  return offboarding;
}

module.exports = {
  initiateOffboarding,
};