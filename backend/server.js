const express = require("express");
const cors = require("cors");
require("dotenv").config();

// ==========================================
// DATABASE
// ==========================================

const db = require("./config/db");

// ==========================================
// ROUTES
// ==========================================

const authRoutes = require("./routes/authRoutes");
const foodRoutes = require("./routes/foodRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

// ✅ RESERVATION ROUTES
const reservationRoutes = require("./routes/reservationRoutes");

// ==========================================
// CREATE EXPRESS APP
// ==========================================

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json());

// ==========================================
// HOME / SERVER TEST
// ==========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "DineMind AI Backend is running!"
  });
});

// ==========================================
// DATABASE TEST
// ==========================================

app.get("/api/test-db", (req, res) => {
  db.query(
    "SELECT 1 AS result",
    (err, results) => {
      if (err) {
        console.error(
          "Database test error:",
          err
        );

        return res.status(500).json({
          success: false,
          message:
            "Database connection failed"
        });
      }

      res.json({
        success: true,
        message:
          "DineMind AI connected to MySQL!",
        data: results
      });
    }
  );
});

// ==========================================
// API ROUTES
// ==========================================

// Authentication
app.use(
  "/api/auth",
  authRoutes
);

// Food / Menu
app.use(
  "/api/foods",
  foodRoutes
);

// Orders
app.use(
  "/api/orders",
  orderRoutes
);

// Admin
app.use(
  "/api/admin",
  adminRoutes
);

// AI Recommendations
app.use(
  "/api/recommendations",
  recommendationRoutes
);

// Reviews
app.use(
  "/api/reviews",
  reviewRoutes
);

// ✅ RESERVATIONS
app.use(
  "/api/reservations",
  reservationRoutes
);

// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found"
  });
});

// ==========================================
// SERVER PORT
// ==========================================

const PORT =
  process.env.PORT || 5000;

// ==========================================
// START SERVER
// ==========================================

app.listen(
  PORT,
  () => {
    console.log(
      `DineMind AI Backend running on port ${PORT}`
    );
  }
);