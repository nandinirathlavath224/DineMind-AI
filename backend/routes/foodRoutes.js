const express = require("express");

const router = express.Router();

const {
  getAllFoods,
  getFoodById
} = require("../controllers/foodController");

// Get all available foods
router.get("/", getAllFoods);

// Get one food item by ID
router.get("/:id", getFoodById);

module.exports = router;