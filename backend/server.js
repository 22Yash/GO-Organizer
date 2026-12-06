require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');

const connectDB = require("./config/db");
const authRoutes = require('./routes/auth');
const githubRoutes = require('./routes/github');
const scanRoutes = require('./routes/scanRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const fileRoutes = require("./routes/file");
const reportRoutes = require('./routes/reportRoutes');

// Connect MongoDB
connectDB();

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(cookieParser());
app.use(express.json());

// Health check route for UptimeRobot (keeps Render & MongoDB awake)
app.get('/health', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.admin().ping();
      return res.status(200).json({ status: 'OK', database: 'Connected' });
    }
    return res.status(503).json({ status: 'Connecting', database: 'Not ready yet' });
  } catch (error) {
    return res.status(500).json({ status: 'Error', message: error.message });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/github', githubRoutes);
app.use('/api/scan', scanRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use("/api/file", fileRoutes);
app.use('/api/reports', reportRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
