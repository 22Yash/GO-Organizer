const express = require("express");
const router = express.Router();
const { startScan } = require("../controllers/scanController");
const { requireAuth } = require("../middleware/auth");

router.post("/", requireAuth, startScan);

module.exports = router;