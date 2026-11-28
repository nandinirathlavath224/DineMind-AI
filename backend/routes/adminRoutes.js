const express = require("express");

const router = express.Router();

const {
  getDashboardStats,
  getAllUsers,
  getBusinessAnalytics
} = require("../controllers/adminController");

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

router.get(
  "/stats",
  getDashboardStats
);

// ==========================================
// GET ALL USERS
// ==========================================

router.get(
  "/users",
  getAllUsers
);

// ==========================================
// BUSINESS INTELLIGENCE ANALYTICS
// ==========================================

router.get(
  "/analytics",
  getBusinessAnalytics
);

module.exports = router;