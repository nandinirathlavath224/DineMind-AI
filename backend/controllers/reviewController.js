const db = require("../config/db");

// ==========================================
// ADD FOOD REVIEW
// ==========================================

const addReview = (req, res) => {
  const {
    user_id,
    food_id,
    rating,
    comment
  } = req.body;

  if (!user_id || !food_id || !rating) {
    return res.status(400).json({
      success: false,
      message:
        "User, food and rating are required"
    });
  }

  if (rating < 1 || rating > 5) {
    return res.status(400).json({
      success: false,
      message:
        "Rating must be between 1 and 5"
    });
  }

  const query = `
    INSERT INTO reviews
    (user_id, food_id, rating, comment)
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    query,
    [
      user_id,
      food_id,
      rating,
      comment || null
    ],
    (err, result) => {
      if (err) {
        console.error(
          "Error adding review:",
          err
        );

        return res.status(500).json({
          success: false,
          message:
            "Failed to submit review"
        });
      }

      res.status(201).json({
        success: true,
        message:
          "Review submitted successfully",
        reviewId: result.insertId
      });
    }
  );
};


// ==========================================
// GET FOOD REVIEWS
// ==========================================

const getFoodReviews = (req, res) => {
  const { food_id } = req.params;

  const query = `
    SELECT
      r.id,
      r.rating,
      r.comment,
      r.created_at,
      u.name AS customer_name
    FROM reviews r
    JOIN users u
      ON r.user_id = u.id
    WHERE r.food_id = ?
    ORDER BY r.created_at DESC
  `;

  db.query(
    query,
    [food_id],
    (err, results) => {
      if (err) {
        console.error(
          "Error fetching reviews:",
          err
        );

        return res.status(500).json({
          success: false,
          message:
            "Failed to fetch reviews"
        });
      }

      res.json({
        success: true,
        reviews: results
      });
    }
  );
};


// ==========================================
// GET FOOD RATING SUMMARY
// ==========================================

const getFoodRating = (req, res) => {
  const { food_id } = req.params;

  const query = `
    SELECT
      COUNT(*) AS total_reviews,
      COALESCE(
        ROUND(AVG(rating), 1),
        0
      ) AS average_rating
    FROM reviews
    WHERE food_id = ?
  `;

  db.query(
    query,
    [food_id],
    (err, results) => {
      if (err) {
        console.error(
          "Error fetching rating:",
          err
        );

        return res.status(500).json({
          success: false,
          message:
            "Failed to fetch rating"
        });
      }

      res.json({
        success: true,
        rating: results[0]
      });
    }
  );
};


module.exports = {
  addReview,
  getFoodReviews,
  getFoodRating
};