const express = require("express");
const router = express.Router();
const axios = require("axios");
const User = require("../modles/User");
const { requireAuth } = require("../middleware/auth");

router.get("/repos", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user || !user.accessToken) {
      return res.status(404).json({ error: "User or access token not found" });
    }

    const githubRes = await axios.get("https://api.github.com/user/repos", {
      headers: {
        Authorization: `Bearer ${user.accessToken}`,
      },
    });

    return res.json({ repos: githubRes.data });
  } catch (err) {
    console.error("GitHub API Error:", err.message);
    return res.status(500).json({ error: "Failed to fetch repos" });
  }
});

module.exports = router;
