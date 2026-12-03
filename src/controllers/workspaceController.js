<<<<<<< HEAD
const {
  normalizeWorkspaceSlug,
  isWorkspaceSlugAvailable,
  createWorkspace,
} = require("../services/workspaceService");

const checkSlug = async (req, res) => {
  try {
    const slug = normalizeWorkspaceSlug(req.params.slug);
    if (!slug) {
      return res.status(400).json({ message: "A valid workspace slug is required" });
    }
    const available = await isWorkspaceSlugAvailable(slug);
    return res.status(200).json({ slug, available });
  } catch (error) {
    return res.status(500).json({ message: "Could not check workspace slug availability" });
  }
};

const create = async (req, res) => {
  try {
    const { ownerId, name, slug } = req.body;
    if (!ownerId) {
      return res.status(400).json({ message: "ownerId is required" });
    }
    const workspace = await createWorkspace(ownerId, name, slug);
    return res.status(201).json({
      message: "Workspace created successfully",
      workspace,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.statusCode ? error.message : "Could not create workspace",
    });
  }
};

module.exports = { checkSlug, create };
=======
const crypto = require("crypto");
const prisma = require("../config/prisma");

// ==========================================
// 1. WORKSPACES
// ==========================================
exports.getWorkspace = async (req, res, next) => {
  try {
    const workspace = await prisma.workspace.findUnique({
      where: { id: req.workspaceId },
    });

    if (!workspace) {
      return res.status(404).json({ success: false, message: "Workspace not found" });
    }

    res.json({ success: true, data: workspace });
  } catch (error) {
    next(error);
  }
};

exports.updateWorkspace = async (req, res, next) => {
  try {
    const { name, timezone } = req.body;
    const updated = await prisma.workspace.update({
      where: { id: req.workspaceId },
      data: {
        ...(name !== undefined && { name }),
        ...(timezone !== undefined && { timezone }),
      },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 2. ROLES
// ==========================================
exports.getRoles = async (req, res, next) => {
  try {
    const roles = await prisma.role.findMany({
      where: { workspaceId: req.workspaceId },
      orderBy: { createdAt: "asc" },
    });

    res.json({ success: true, data: roles });
  } catch (error) {
    next(error);
  }
};

exports.createRole = async (req, res, next) => {
  try {
    const { name, permissions } = req.body;
    const role = await prisma.role.create({
      data: {
        workspaceId: req.workspaceId,
        name,
        permissions: permissions || [],
      },
    });

    res.status(201).json({ success: true, data: role });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 3. INVITES
// ==========================================
exports.getInvites = async (req, res, next) => {
  try {
    const invites = await prisma.invite.findMany({
      where: { workspaceId: req.workspaceId },
      orderBy: { createdAt: "desc" },
    });

    res.json({ success: true, data: invites });
  } catch (error) {
    next(error);
  }
};

exports.createInvite = async (req, res, next) => {
  try {
    const { email, roleId, department } = req.body;
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const invite = await prisma.invite.create({
      data: {
        workspaceId: req.workspaceId,
        email,
        roleId,
        department,
        token,
        expiresAt,
        invitedById: req.user.id,
      },
    });

    res.status(201).json({ success: true, data: invite });
  } catch (error) {
    next(error);
  }
};

exports.acceptInvite = async (req, res, next) => {
  try {
    const { token } = req.body;
    const invite = await prisma.invite.findUnique({ where: { token } });

    if (!invite || invite.acceptedAt || new Date() > invite.expiresAt) {
      return res.status(400).json({ success: false, message: "Invalid or expired invite token" });
    }

    const [employee] = await prisma.$transaction([
      prisma.employee.create({
        data: {
          workspaceId: invite.workspaceId,
          userId: req.user.id,
          roleId: invite.roleId,
          department: invite.department,
          hireDate: new Date(),
        },
      }),
      prisma.invite.update({
        where: { id: invite.id },
        data: { acceptedAt: new Date() },
      }),
    ]);

    res.status(201).json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
};

exports.revokeInvite = async (req, res, next) => {
  try {
    const existing = await prisma.invite.findFirst({
      where: { id: req.params.id, workspaceId: req.workspaceId },
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: "Invite not found" });
    }

    await prisma.invite.delete({ where: { id: existing.id } });
    res.json({ success: true, message: "Invite revoked" });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 4. EMPLOYEES
// ==========================================
exports.getEmployees = async (req, res, next) => {
  try {
    const employees = await prisma.employee.findMany({
      where: { workspaceId: req.workspaceId },
      include: {
        user: { select: { id: true, email: true, fullName: true } },
        role: true,
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ success: true, data: employees });
  } catch (error) {
    next(error);
  }
};

exports.createEmployee = async (req, res, next) => {
  try {
    const { userId, roleId, department, jobTitle, hireDate } = req.body;
    const employee = await prisma.employee.create({
      data: {
        workspaceId: req.workspaceId,
        userId,
        roleId,
        department,
        jobTitle,
        hireDate: hireDate ? new Date(hireDate) : new Date(),
      },
    });

    res.status(201).json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
};

exports.updateEmployee = async (req, res, next) => {
  try {
    const existing = await prisma.employee.findFirst({
      where: { id: req.params.id, workspaceId: req.workspaceId },
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: "Employee not found" });
    }

    const { department, jobTitle, status, roleId } = req.body;
    const employee = await prisma.employee.update({
      where: { id: existing.id },
      data: {
        ...(department !== undefined && { department }),
        ...(jobTitle !== undefined && { jobTitle }),
        ...(status !== undefined && { status }),
        ...(roleId !== undefined && { roleId }),
      },
    });

    res.json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 5. ONBOARDING
// ==========================================
exports.getOnboardingTasks = async (req, res, next) => {
  try {
    const tasks = await prisma.onboardingTask.findMany({
      where: { workspaceId: req.workspaceId },
      orderBy: { dueDate: "asc" },
    });

    res.json({ success: true, data: tasks });
  } catch (error) {
    next(error);
  }
};

exports.toggleOnboardingTask = async (req, res, next) => {
  try {
    const existing = await prisma.onboardingTask.findFirst({
      where: { id: req.params.id, workspaceId: req.workspaceId },
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: "Onboarding task not found" });
    }

    const completed = Boolean(req.body.completed);
    const task = await prisma.onboardingTask.update({
      where: { id: existing.id },
      data: {
        completed,
        completedAt: completed ? new Date() : null,
      },
    });

    res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 6. CHECK-INS
// ==========================================
exports.getCheckIns = async (req, res, next) => {
  try {
    const checkIns = await prisma.checkIn.findMany({
      where: { workspaceId: req.workspaceId },
      orderBy: { createdAt: "desc" },
    });

    res.json({ success: true, data: checkIns });
  } catch (error) {
    next(error);
  }
};

exports.submitCheckIn = async (req, res, next) => {
  try {
    const { mood, blockers, highlights } = req.body;
    const checkIn = await prisma.checkIn.create({
      data: {
        workspaceId: req.workspaceId,
        employeeId: req.user.employeeId,
        mood,
        blockers,
        highlights,
      },
    });

    res.status(201).json({ success: true, data: checkIn });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 7. PULSE SURVEYS
// ==========================================
exports.getSurveys = async (req, res, next) => {
  try {
    const surveys = await prisma.survey.findMany({
      where: { workspaceId: req.workspaceId },
      include: { _count: { select: { responses: true } } },
      orderBy: { createdAt: "desc" },
    });

    res.json({ success: true, data: surveys });
  } catch (error) {
    next(error);
  }
};

exports.createSurvey = async (req, res, next) => {
  try {
    const { title, questions, closesAt } = req.body;
    const survey = await prisma.survey.create({
      data: {
        workspaceId: req.workspaceId,
        title,
        questions,
        closesAt: closesAt ? new Date(closesAt) : null,
      },
    });

    res.status(201).json({ success: true, data: survey });
  } catch (error) {
    next(error);
  }
};

exports.submitSurveyResponse = async (req, res, next) => {
  try {
    const survey = await prisma.survey.findFirst({
      where: { id: req.params.id, workspaceId: req.workspaceId },
    });

    if (!survey) {
      return res.status(404).json({ success: false, message: "Survey not found" });
    }

    if (survey.closesAt && new Date() > survey.closesAt) {
      return res.status(400).json({ success: false, message: "Survey is closed" });
    }

    const response = await prisma.surveyResponse.create({
      data: {
        surveyId: survey.id,
        employeeId: req.user.employeeId,
        answers: req.body.answers,
      },
    });

    res.status(201).json({ success: true, data: response });
  } catch (error) {
    next(error);
  }
};
>>>>>>> fd61c4be7d6294aa915a290b865c54279c4c57c7
