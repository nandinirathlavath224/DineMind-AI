const express = require("express");

const router = express.Router();

const {
  getRecommendations
} = require("../controllers/recommendationController");

// GET AI recommendations for a customer
router.get(
  "/:user_id",
  getRecommendations
);

module.exports = router;