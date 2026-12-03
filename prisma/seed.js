require("dotenv").config();
const bcrypt = require("bcryptjs");
const prisma = require("../src/config/prisma");

async function main() {
  const workspace = await prisma.workspace.upsert({
    where: { slug: "hrstack-hq" },
    update: {},
    create: {
      name: "HRStack HQ",
      slug: "hrstack-hq",
    },
  });

  const passwordHash = await bcrypt.hash("ChangeMe123!", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@hrstack.local" },
    update: {},
    create: {
      email: "admin@hrstack.local",
      password: passwordHash,
      isEmailVerified: true,
    },
  });

  const employeeUser = await prisma.user.upsert({
    where: { email: "employee@hrstack.local" },
    update: {},
    create: {
      email: "employee@hrstack.local",
      password: passwordHash,
      isEmailVerified: true,
    },
  });

  await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: { workspaceId: workspace.id, userId: adminUser.id },
    },
    update: { role: "ADMIN" },
    create: {
      workspaceId: workspace.id,
      userId: adminUser.id,
      role: "ADMIN",
    },
  });

  await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: { workspaceId: workspace.id, userId: employeeUser.id },
    },
    update: { role: "EMPLOYEE" },
    create: {
      workspaceId: workspace.id,
      userId: employeeUser.id,
      role: "EMPLOYEE",
    },
  });

  const employee = await prisma.employee.upsert({
    where: {
      workspaceId_employeeCode: { workspaceId: workspace.id, employeeCode: "EMP-001" },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      userId: employeeUser.id,
      employeeCode: "EMP-001",
      fullName: "Chidi Employee",
      department: "Engineering",
      jobTitle: "Backend Engineer",
      workMode: "HYBRID",
      leaveBalance: 20,
    },
  });

  const nigerianHolidays = [
    { name: "New Year's Day", date: new Date("2026-01-01T00:00:00.000Z"), isStatutory: true },
    { name: "Workers' Day", date: new Date("2026-05-01T00:00:00.000Z"), isStatutory: true },
    { name: "Democracy Day", date: new Date("2026-06-12T00:00:00.000Z"), isStatutory: true },
    { name: "Independence Day", date: new Date("2026-10-01T00:00:00.000Z"), isStatutory: true },
    { name: "Christmas Day", date: new Date("2026-12-25T00:00:00.000Z"), isStatutory: true },
    { name: "Boxing Day", date: new Date("2026-12-26T00:00:00.000Z"), isStatutory: true },
  ];

  for (const h of nigerianHolidays) {
    const existing = await prisma.holiday.findFirst({
      where: { workspaceId: workspace.id, name: h.name, date: h.date },
    });
    if (!existing) {
      await prisma.holiday.create({
        data: { ...h, workspaceId: workspace.id },
      });
    }
  }

  const assets = [
    {
      name: 'MacBook Pro 14"',
      serialNumber: "MBP-NG-001",
      category: "Laptop",
      status: "ASSIGNED",
      assignedToEmployeeId: employee.id,
      assignedAt: new Date(),
    },
    {
      name: 'Dell 27" Monitor',
      serialNumber: "DELL-NG-002",
      category: "Monitor",
      status: "AVAILABLE",
    },
    {
      name: "MTN 5G Router",
      serialNumber: "MTN-5G-003",
      category: "Connectivity",
      status: "AVAILABLE",
    },
  ];

  for (const asset of assets) {
    await prisma.asset.upsert({
      where: {
        workspaceId_serialNumber: {
          workspaceId: workspace.id,
          serialNumber: asset.serialNumber,
        },
      },
      update: {},
      create: { ...asset, workspaceId: workspace.id },
    });
  }

  console.log("Seed completed for workspace:", workspace.slug);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });