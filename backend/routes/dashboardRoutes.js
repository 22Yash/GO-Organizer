// routes/dashboardRoutes.js
const express = require('express');
const router = express.Router();
const { getDashboardSummary } = require('../controllers/dashboardController');
const { requireAuth } = require('../middleware/auth');

router.get('/:userId', requireAuth, (req, res, next) => {
  if (req.params.userId !== req.userId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  return next();
}, getDashboardSummary);

module.exports = router;
