const express = require("express");
const router = express.Router();
const {
  getFilePreview,
  getImpactAnalysis,
} = require("../controllers/fileController");
const { requireAuth } = require("../middleware/auth");

router.get("/preview", requireAuth, getFilePreview);
router.get("/impact", requireAuth, getImpactAnalysis);

module.exports = router;
