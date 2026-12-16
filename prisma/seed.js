require("dotenv").config();
const bcrypt = require("bcryptjs");
const prisma = require("../src/config/prisma");

async function main() {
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

  const staffUser = await prisma.user.upsert({
    where: { email: "employee@hrstack.local" },
    update: {},
    create: {
      email: "employee@hrstack.local",
      password: passwordHash,
      isEmailVerified: true,
    },
  });

  const workspace = await prisma.workspace.upsert({
    where: { slug: "hrstack-hq" },
    update: {},
    create: {
      name: "HRStack HQ",
      slug: "hrstack-hq",
      ownerId: adminUser.id,
    },
  });

  await prisma.role.upsert({
    where: { workspaceId_name: { workspaceId: workspace.id, name: "ADMIN" } },
    update: {},
    create: { workspaceId: workspace.id, name: "ADMIN", isSystem: true, permissions: ["*"] },
  });

  await prisma.role.upsert({
    where: { workspaceId_name: { workspaceId: workspace.id, name: "EMPLOYEE" } },
    update: {},
    create: {
      workspaceId: workspace.id,
      name: "EMPLOYEE",
      isSystem: true,
      permissions: ["leave:request", "checkin:create", "survey:respond", "document:read"],
    },
  });

  await prisma.workspaceMember.upsert({
    where: { workspaceId_userId: { workspaceId: workspace.id, userId: adminUser.id } },
    update: { role: "ADMIN" },
    create: { workspaceId: workspace.id, userId: adminUser.id, role: "ADMIN" },
  });

  await prisma.workspaceMember.upsert({
    where: { workspaceId_userId: { workspaceId: workspace.id, userId: staffUser.id } },
    update: { role: "EMPLOYEE" },
    create: { workspaceId: workspace.id, userId: staffUser.id, role: "EMPLOYEE" },
  });

  const employee = await prisma.employee.upsert({
    where: { workspaceId_employeeCode: { workspaceId: workspace.id, employeeCode: "EMP-001" } },
    update: {},
    create: {
      workspaceId: workspace.id,
      userId: staffUser.id,
      employeeCode: "EMP-001",
      fullName: "Ada Lovelace",
      department: "Engineering",
      jobTitle: "Backend Engineer",
      workMode: "REMOTE",
    },
  });

  await prisma.onboardingChecklist.create({
    data: {
      workspaceId: workspace.id,
      employeeId: employee.id,
      title: "Engineering Onboarding",
      status: "IN_PROGRESS",
      items: [
        { id: "1", title: "Verify Docker Postgres, Redis, and MinIO", completed: true },
        { id: "2", title: "Review multi-tenant RLS policies", completed: false },
      ],
    },
  });

  await prisma.survey.create({
    data: {
      workspaceId: workspace.id,
      title: "Milestone 1 Setup Pulse",
      questions: ["Was local setup smooth?", "Any environment blockers?"],
      responses: [],
      status: "ACTIVE",
    },
  });

  const nigerianStatutoryHolidays = [
    { name: "New Year's Day", date: "2026-01-01", description: "Federal public holiday celebrating New Year's Day", isRecurring: true },
    { name: "Eid al-Fitr", date: "2026-03-20", description: "Islamic festival marking the end of Ramadan", isRecurring: false },
    { name: "Good Friday", date: "2026-04-03", description: "Christian observance preceding Easter Sunday", isRecurring: false },
    { name: "Easter Monday", date: "2026-04-06", description: "Christian public holiday following Easter Sunday", isRecurring: false },
    { name: "Workers' Day", date: "2026-05-01", description: "International Workers' Day public holiday", isRecurring: true },
    { name: "Eid al-Adha", date: "2026-05-27", description: "Islamic Festival of Sacrifice", isRecurring: false },
    { name: "Democracy Day", date: "2026-06-12", description: "Nigerian national holiday commemorating democratic governance", isRecurring: true },
    { name: "Eid al-Maulud", date: "2026-08-26", description: "Observance of the birth of Prophet Muhammad", isRecurring: false },
    { name: "Independence Day", date: "2026-10-01", description: "Nigerian National Independence Day", isRecurring: true },
    { name: "Christmas Day", date: "2026-12-25", description: "Public holiday celebrating Christmas", isRecurring: true },
    { name: "Boxing Day", date: "2026-12-26", description: "Public holiday following Christmas Day", isRecurring: true },
  ];

  for (const holiday of nigerianStatutoryHolidays) {
    const parsedDate = new Date(`${holiday.date}T00:00:00.000Z`);
    await prisma.holiday.upsert({
      where: {
        workspaceId_date_name: {
          workspaceId: workspace.id,
          date: parsedDate,
          name: holiday.name,
        },
      },
      update: {
        type: "STATUTORY",
        description: holiday.description,
        isRecurring: holiday.isRecurring,
      },
      create: {
        workspaceId: workspace.id,
        name: holiday.name,
        date: parsedDate,
        type: "STATUTORY",
        description: holiday.description,
        isRecurring: holiday.isRecurring,
      },
    });
  }

  console.log("Seed completed:", { workspaceId: workspace.id, adminEmail: adminUser.email });
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });