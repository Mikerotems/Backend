const express = require("express");
const workspaceController = require("../controllers/workspaceController");
const {
  validateWorkspaceSlug,
  validateCreateWorkspace,
} = require("../middleware/requestValidation");

const router = express.Router();

router.get("/slug/:slug", validateWorkspaceSlug, workspaceController.checkSlug);
router.post("/", validateCreateWorkspace, workspaceController.create);

module.exports = router;
