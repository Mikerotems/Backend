const express = require("express");
const { checkSlug, create } = require("../controllers/workspaceController");

const router = express.Router();

router.get("/slug/:slug", checkSlug);
router.post("/", create);

module.exports = router;
