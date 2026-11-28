const express = require("express");

const router = express.Router();

const {
  placeOrder,
  getUserOrders,
  updateOrderStatus,
  getAllOrders
} = require("../controllers/orderController");

// Place order
router.post("/", placeOrder);

// Get all orders for staff
router.get("/all", getAllOrders);

// Get user's order history
router.get("/user/:user_id", getUserOrders);

// Update order status
router.put("/:id/status", updateOrderStatus);

module.exports = router;