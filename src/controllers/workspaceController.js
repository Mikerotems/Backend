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
