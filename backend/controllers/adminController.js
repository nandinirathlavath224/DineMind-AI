const db = require("../config/db");

// ==========================================
// GET ADMIN DASHBOARD STATISTICS
// ==========================================

const getDashboardStats = (req, res) => {
  const queries = {
    customers: `
      SELECT COUNT(*) AS total
      FROM users
      WHERE role = 'customer'
    `,

    staff: `
      SELECT COUNT(*) AS total
      FROM users
      WHERE role = 'staff'
    `,

    orders: `
      SELECT COUNT(*) AS total
      FROM orders
    `,

    foods: `
      SELECT COUNT(*) AS total
      FROM foods
    `,

    revenue: `
      SELECT COALESCE(SUM(total_amount), 0) AS total
      FROM orders
      WHERE status != 'cancelled'
    `,

    pendingOrders: `
      SELECT COUNT(*) AS total
      FROM orders
      WHERE status = 'pending'
    `,

    completedOrders: `
      SELECT COUNT(*) AS total
      FROM orders
      WHERE status = 'completed'
    `
  };

  db.query(queries.customers, (err, customerResult) => {
    if (err) {
      console.error("Customer count error:", err);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch customer statistics"
      });
    }

    db.query(queries.staff, (err, staffResult) => {
      if (err) {
        console.error("Staff count error:", err);

        return res.status(500).json({
          success: false,
          message: "Failed to fetch staff statistics"
        });
      }

      db.query(queries.orders, (err, orderResult) => {
        if (err) {
          console.error("Order count error:", err);

          return res.status(500).json({
            success: false,
            message: "Failed to fetch order statistics"
          });
        }

        db.query(queries.foods, (err, foodResult) => {
          if (err) {
            console.error("Food count error:", err);

            return res.status(500).json({
              success: false,
              message: "Failed to fetch food statistics"
            });
          }

          db.query(
            queries.revenue,
            (err, revenueResult) => {
              if (err) {
                console.error("Revenue error:", err);

                return res.status(500).json({
                  success: false,
                  message:
                    "Failed to fetch revenue statistics"
                });
              }

              db.query(
                queries.pendingOrders,
                (err, pendingResult) => {
                  if (err) {
                    console.error(
                      "Pending orders error:",
                      err
                    );

                    return res.status(500).json({
                      success: false,
                      message:
                        "Failed to fetch pending order statistics"
                    });
                  }

                  db.query(
                    queries.completedOrders,
                    (err, completedResult) => {
                      if (err) {
                        console.error(
                          "Completed orders error:",
                          err
                        );

                        return res.status(500).json({
                          success: false,
                          message:
                            "Failed to fetch completed order statistics"
                        });
                      }

                      res.json({
                        success: true,

                        message:
                          "Dashboard statistics fetched successfully",

                        stats: {
                          totalCustomers:
                            customerResult[0].total,

                          totalStaff:
                            staffResult[0].total,

                          totalOrders:
                            orderResult[0].total,

                          totalFoods:
                            foodResult[0].total,

                          totalRevenue:
                            Number(
                              revenueResult[0].total
                            ),

                          pendingOrders:
                            pendingResult[0].total,

                          completedOrders:
                            completedResult[0].total
                        }
                      });
                    }
                  );
                }
              );
            }
          );
        });
      });
    });
  });
};


// ==========================================
// GET ALL USERS
// ==========================================

const getAllUsers = (req, res) => {
  const query = `
    SELECT
      id,
      name,
      email,
      role,
      created_at
    FROM users
    ORDER BY created_at DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Get users error:", err);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch users"
      });
    }

    res.json({
      success: true,
      users: results
    });
  });
};


// ==========================================
// GET BUSINESS INTELLIGENCE ANALYTICS
// ==========================================

const getBusinessAnalytics = (req, res) => {

  // ==========================================
  // LAST 7 DAYS SALES
  // ==========================================

  const salesQuery = `
    SELECT
      DATE(order_date) AS sale_date,
      COUNT(*) AS total_orders,
      COALESCE(
        SUM(total_amount),
        0
      ) AS revenue
    FROM orders
    WHERE status != 'cancelled'
      AND order_date >= DATE_SUB(
        CURDATE(),
        INTERVAL 6 DAY
      )
    GROUP BY DATE(order_date)
    ORDER BY sale_date ASC
  `;


  // ==========================================
  // TOP 5 MOST ORDERED FOODS
  // ==========================================

  const topFoodsQuery = `
    SELECT
      f.id,
      f.name,
      f.category,
      SUM(oi.quantity) AS total_quantity,
      COUNT(DISTINCT oi.order_id) AS order_count,
      COALESCE(
        SUM(
          oi.quantity * oi.price
        ),
        0
      ) AS revenue
    FROM order_items oi

    JOIN foods f
      ON oi.food_id = f.id

    JOIN orders o
      ON oi.order_id = o.id

    WHERE o.status != 'cancelled'

    GROUP BY
      f.id,
      f.name,
      f.category

    ORDER BY
      total_quantity DESC

    LIMIT 5
  `;


  // ==========================================
  // ORDER STATUS DISTRIBUTION
  // ==========================================

  const statusQuery = `
    SELECT
      status,
      COUNT(*) AS total
    FROM orders
    GROUP BY status
    ORDER BY total DESC
  `;


  // ==========================================
  // CATEGORY PERFORMANCE
  // ==========================================

  const categoryQuery = `
    SELECT
      f.category,
      SUM(oi.quantity) AS total_quantity,
      COALESCE(
        SUM(
          oi.quantity * oi.price
        ),
        0
      ) AS revenue
    FROM order_items oi

    JOIN foods f
      ON oi.food_id = f.id

    JOIN orders o
      ON oi.order_id = o.id

    WHERE o.status != 'cancelled'

    GROUP BY f.category

    ORDER BY revenue DESC
  `;


  // ==========================================
  // EXECUTE SALES QUERY
  // ==========================================

  db.query(
    salesQuery,
    (err, salesResults) => {

      if (err) {
        console.error(
          "Sales analytics error:",
          err
        );

        return res.status(500).json({
          success: false,
          message:
            "Failed to fetch sales analytics"
        });
      }


      // ========================================
      // EXECUTE TOP FOODS QUERY
      // ========================================

      db.query(
        topFoodsQuery,
        (err, topFoodsResults) => {

          if (err) {
            console.error(
              "Top foods analytics error:",
              err
            );

            return res.status(500).json({
              success: false,
              message:
                "Failed to fetch top food analytics"
            });
          }


          // ======================================
          // EXECUTE STATUS QUERY
          // ======================================

          db.query(
            statusQuery,
            (err, statusResults) => {

              if (err) {
                console.error(
                  "Order status analytics error:",
                  err
                );

                return res.status(500).json({
                  success: false,
                  message:
                    "Failed to fetch order status analytics"
                });
              }


              // ====================================
              // EXECUTE CATEGORY QUERY
              // ====================================

              db.query(
                categoryQuery,
                (err, categoryResults) => {

                  if (err) {
                    console.error(
                      "Category analytics error:",
                      err
                    );

                    return res.status(500).json({
                      success: false,
                      message:
                        "Failed to fetch category analytics"
                    });
                  }


                  // ==================================
                  // FINAL RESPONSE
                  // ==================================

                  res.json({
                    success: true,

                    message:
                      "Business analytics fetched successfully",

                    analytics: {

                      salesLast7Days:
                        salesResults,

                      topFoods:
                        topFoodsResults,

                      orderStatus:
                        statusResults,

                      categoryPerformance:
                        categoryResults

                    }
                  });
                }
              );
            }
          );
        }
      );
    }
  );
};


// ==========================================
// EXPORT FUNCTIONS
// ==========================================

module.exports = {
  getDashboardStats,
  getAllUsers,
  getBusinessAnalytics
};