const db = require("../config/db");

// Get all available foods
const getAllFoods = (req, res) => {
  const query = `
    SELECT *
    FROM foods
    WHERE is_available = TRUE
    ORDER BY category, name
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Error fetching foods:", err);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch food items"
      });
    }

    res.json({
      success: true,
      message: "Food items fetched successfully",
      foods: results
    });
  });
};

// Get a single food item
const getFoodById = (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT *
    FROM foods
    WHERE id = ? AND is_available = TRUE
  `;

  db.query(query, [id], (err, results) => {
    if (err) {
      console.error("Error fetching food:", err);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch food item"
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Food item not found"
      });
    }

    res.json({
      success: true,
      food: results[0]
    });
  });
};

module.exports = {
  getAllFoods,
  getFoodById
};