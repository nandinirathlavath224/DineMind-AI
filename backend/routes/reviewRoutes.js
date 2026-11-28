const express = require("express");

const router = express.Router();

const {
  addReview,
  getFoodReviews,
  getFoodRating
} = require("../controllers/reviewController");

router.post(
  "/",
  addReview
);

router.get(
  "/food/:food_id",
  getFoodReviews
);

router.get(
  "/food/:food_id/rating",
  getFoodRating
);

module.exports = router;