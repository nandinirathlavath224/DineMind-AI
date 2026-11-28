const express = require("express");

const router = express.Router();

const {
  getAvailableTables,
  createReservation,
  getUserReservations,
  cancelReservation
} = require("../controllers/reservationController");

// Find available tables
router.get(
  "/available",
  getAvailableTables
);

// Create reservation
router.post(
  "/",
  createReservation
);

// Get user's reservations
router.get(
  "/user/:user_id",
  getUserReservations
);

// Cancel reservation
router.put(
  "/:id/cancel",
  cancelReservation
);

module.exports = router;