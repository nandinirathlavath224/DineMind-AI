const db = require("../config/db");

// ==========================================
// GET AI FOOD RECOMMENDATIONS
// ==========================================

const getRecommendations = (req, res) => {
  const { user_id } = req.params;

  if (!user_id) {
    return res.status(400).json({
      success: false,
      message: "User ID is required"
    });
  }

  // ==========================================
  // STEP 1
  // ANALYZE CUSTOMER ORDER HISTORY
  // ==========================================

  const historyQuery = `
    SELECT
      f.id AS food_id,
      f.name,
      f.category,
      oi.quantity,
      o.order_date
    FROM orders o
    JOIN order_items oi
      ON o.id = oi.order_id
    JOIN foods f
      ON oi.food_id = f.id
    WHERE o.user_id = ?
      AND o.status != 'cancelled'
    ORDER BY o.order_date DESC
  `;

  db.query(
    historyQuery,
    [user_id],
    (err, history) => {
      if (err) {
        console.error(
          "Recommendation history error:",
          err
        );

        return res.status(500).json({
          success: false,
          message:
            "Failed to analyze customer history"
        });
      }

      // ==========================================
      // FIRST-TIME CUSTOMER
      // ==========================================

      if (history.length === 0) {
        const newCustomerQuery = `
          SELECT
            f.id,
            f.name,
            f.category,
            f.description,
            f.price,
            f.image,
            COALESCE(
              AVG(r.rating),
              0
            ) AS average_rating
          FROM foods f
          LEFT JOIN reviews r
            ON f.id = r.food_id
          WHERE f.is_available = TRUE
          GROUP BY
            f.id,
            f.name,
            f.category,
            f.description,
            f.price,
            f.image
          ORDER BY average_rating DESC, f.id DESC
          LIMIT 5
        `;

        return db.query(
          newCustomerQuery,
          (err, foods) => {
            if (err) {
              console.error(
                "New customer recommendation error:",
                err
              );

              return res.status(500).json({
                success: false,
                message:
                  "Failed to generate recommendations"
              });
            }

            const recommendations =
              foods.map((food) => ({
                ...food,
                ai_match: 75,
                recommendation_reason:
                  "Popular choice selected for a new DineMind customer."
              }));

            return res.json({
              success: true,
              message:
                "Recommendations generated successfully",
              reason:
                "Popular choices for new customers",
              taste_profile: {
                type: "New Customer",
                favorite_category:
                  "Not enough history yet"
              },
              recommendations
            });
          }
        );
      }

      // ==========================================
      // STEP 2
      // CALCULATE CUSTOMER CATEGORY PREFERENCE
      // ==========================================

      const categoryStats = {};

      let totalQuantity = 0;

      history.forEach((item) => {
        const category = item.category;
        const quantity = Number(item.quantity);

        totalQuantity += quantity;

        if (!categoryStats[category]) {
          categoryStats[category] = {
            quantity: 0,
            orders: 0
          };
        }

        categoryStats[category].quantity +=
          quantity;

        categoryStats[category].orders += 1;
      });

      // ==========================================
      // FIND FAVORITE CATEGORY
      // ==========================================

      let favoriteCategory = null;
      let highestQuantity = 0;

      Object.keys(categoryStats).forEach(
        (category) => {
          if (
            categoryStats[category].quantity >
            highestQuantity
          ) {
            highestQuantity =
              categoryStats[category].quantity;

            favoriteCategory = category;
          }
        }
      );

      // ==========================================
      // FIND MOST ORDERED FOOD
      // ==========================================

      const foodFrequency = {};

      history.forEach((item) => {
        if (!foodFrequency[item.food_id]) {
          foodFrequency[item.food_id] = 0;
        }

        foodFrequency[item.food_id] +=
          Number(item.quantity);
      });

      let mostOrderedFoodId = null;
      let highestFoodFrequency = 0;

      Object.keys(foodFrequency).forEach(
        (foodId) => {
          if (
            foodFrequency[foodId] >
            highestFoodFrequency
          ) {
            highestFoodFrequency =
              foodFrequency[foodId];

            mostOrderedFoodId = foodId;
          }
        }
      );

      // ==========================================
      // STEP 3
      // GET AVAILABLE FOOD CANDIDATES
      // ==========================================

      const candidateQuery = `
        SELECT
          f.id,
          f.name,
          f.category,
          f.description,
          f.price,
          f.image,

          COALESCE(
            AVG(r.rating),
            0
          ) AS average_rating,

          COALESCE(
            SUM(oi.quantity),
            0
          ) AS total_ordered

        FROM foods f

        LEFT JOIN reviews r
          ON f.id = r.food_id

        LEFT JOIN order_items oi
          ON f.id = oi.food_id

        LEFT JOIN orders o
          ON oi.order_id = o.id
          AND o.status != 'cancelled'

        WHERE f.is_available = TRUE

        GROUP BY
          f.id,
          f.name,
          f.category,
          f.description,
          f.price,
          f.image
      `;

      db.query(
        candidateQuery,
        (err, foods) => {
          if (err) {
            console.error(
              "Candidate food query error:",
              err
            );

            return res.status(500).json({
              success: false,
              message:
                "Failed to find recommendation candidates"
            });
          }

          // ==========================================
          // STEP 4
          // CALCULATE AI MATCH SCORE
          // ==========================================

          const scoredFoods = foods.map(
            (food) => {
              const categoryData =
                categoryStats[
                  food.category
                ];

              // ------------------------------
              // CATEGORY SCORE - 40%
              // ------------------------------

              let categoryScore = 0;

              if (categoryData) {
                categoryScore =
                  (categoryData.quantity /
                    totalQuantity) *
                  40;
              }

              // ------------------------------
              // FREQUENCY SCORE - 25%
              // ------------------------------

              let frequencyScore = 0;

              const orderedCount =
                Number(food.total_ordered);

              if (
                highestFoodFrequency > 0
              ) {
                frequencyScore =
                  (Math.min(
                    orderedCount,
                    highestFoodFrequency
                  ) /
                    highestFoodFrequency) *
                  25;
              }

              // ------------------------------
              // RATING SCORE - 15%
              // ------------------------------

              const rating =
                Number(
                  food.average_rating
                );

              let ratingScore = 0;

              if (rating > 0) {
                ratingScore =
                  (rating / 5) * 15;
              }

              // ------------------------------
              // DISCOVERY SCORE - 20%
              // ------------------------------

              const alreadyOrdered =
                foodFrequency[
                  food.id
                ];

              let discoveryScore = 20;

              if (alreadyOrdered) {
                discoveryScore = 5;
              }

              // ------------------------------
              // FINAL SCORE
              // ------------------------------

              let totalScore =
                categoryScore +
                frequencyScore +
                ratingScore +
                discoveryScore;

              // Keep score between 0 and 100
              totalScore = Math.min(
                Math.round(totalScore),
                100
              );

              // Minimum visual score
              // for recommendation display
              if (totalScore < 50) {
                totalScore = 50;
              }

              // ==================================
              // GENERATE EXPLANATION
              // ==================================

              const reasons = [];

              if (
                food.category ===
                favoriteCategory
              ) {
                reasons.push(
                  `You frequently choose ${favoriteCategory}`
                );
              }

              if (!alreadyOrdered) {
                reasons.push(
                  "You have not tried this item yet"
                );
              }

              if (
                rating >= 4
              ) {
                reasons.push(
                  `Customers rate it ${rating.toFixed(
                    1
                  )}/5`
                );
              }

              if (
                categoryData &&
                categoryData.quantity >= 2
              ) {
                reasons.push(
                  "Matches your previous ordering pattern"
                );
              }

              if (
                reasons.length === 0
              ) {
                reasons.push(
                  "Matches your overall food preferences"
                );
              }

              return {
                id: food.id,
                name: food.name,
                category: food.category,
                description:
                  food.description,
                price: food.price,
                image: food.image,

                ai_match: totalScore,

                average_rating:
                  rating,

                recommendation_reason:
                  reasons.join(" • ")
              };
            }
          );

          // ==========================================
          // SORT BY AI MATCH SCORE
          // ==========================================

          scoredFoods.sort(
            (a, b) =>
              b.ai_match -
              a.ai_match
          );

          // ==========================================
          // TOP 5 RECOMMENDATIONS
          // ==========================================

          const recommendations =
            scoredFoods.slice(0, 5);

          // ==========================================
          // RESPONSE
          // ==========================================

          return res.json({
            success: true,

            message:
              "AI recommendations generated successfully",

            reason:
              "DineMind analyzed your ordering pattern",

            taste_profile: {
              favorite_category:
                favoriteCategory,

              total_items_ordered:
                totalQuantity,

              most_ordered_food_id:
                mostOrderedFoodId
            },

            scoring: {
              category_preference: "40%",
              ordering_frequency: "25%",
              customer_rating: "15%",
              new_food_discovery: "20%"
            },

            recommendations
          });
        }
      );
    }
  );
};


// ==========================================
// EXPORT
// ==========================================

module.exports = {
  getRecommendations
};