const prisma = require("../config/prisma");

const normalizeWorkspaceSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const isWorkspaceSlugAvailable = async (slug) => {
  const normalizedSlug = normalizeWorkspaceSlug(String(slug || ""));
  if (!normalizedSlug) {
    return false;
  }

  const workspace = await prisma.workspace.findUnique({
    where: { slug: normalizedSlug },
  });
  return !workspace;
};

const createWorkspace = async (ownerId, name, requestedSlug) => {
  const normalizedName = String(name || "").trim();
  const slug = normalizeWorkspaceSlug(requestedSlug);

  if (!normalizedName) {
    const error = new Error("Workspace name is required");
    error.statusCode = 400;
    throw error;
  }
  if (!slug) {
    const error = new Error("A valid workspace slug is required");
    error.statusCode = 400;
    throw error;
  }

  if (!(await isWorkspaceSlugAvailable(slug))) {
    const error = new Error("Workspace slug is already taken");
    error.statusCode = 409;
    throw error;
  }

  return prisma.workspace.create({
    data: { name: normalizedName, slug, ownerId },
  });
};

module.exports = {
  normalizeWorkspaceSlug,
  isWorkspaceSlugAvailable,
  createWorkspace,
};
