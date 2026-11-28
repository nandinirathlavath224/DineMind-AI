const db = require("../config/db");

// ==========================================
// AUTOMATIC ORDER STATUS PROCESS
// ==========================================

const startAutomaticOrderProcess = (orderId) => {
  const statusFlow = [
    "confirmed",
    "preparing",
    "ready",
    "completed"
  ];

  let currentIndex = 0;

  const moveToNextStatus = () => {
    if (currentIndex >= statusFlow.length) {
      return;
    }

    const nextStatus = statusFlow[currentIndex];

    const query = `
      UPDATE orders
      SET status = ?
      WHERE id = ?
    `;

    db.query(
      query,
      [nextStatus, orderId],
      (err, result) => {
        if (err) {
          console.error(
            `Automatic status update error for Order #${orderId}:`,
            err
          );

          return;
        }

        if (result.affectedRows === 0) {
          console.error(
            `Order #${orderId} not found`
          );

          return;
        }

        console.log(
          `Order #${orderId} → ${nextStatus}`
        );

        currentIndex++;

        // Continue to next status after 3 seconds
        if (currentIndex < statusFlow.length) {
          setTimeout(
            moveToNextStatus,
            3000
          );
        }
      }
    );
  };

  // First status change:
  // pending → confirmed after 3 seconds
  setTimeout(
    moveToNextStatus,
    3000
  );
};


// ==========================================
// PLACE A NEW ORDER
// ==========================================

const placeOrder = (req, res) => {
  const {
    user_id,
    total_amount,
    order_type,
    items
  } = req.body;

  if (
    !user_id ||
    !total_amount ||
    !items ||
    items.length === 0
  ) {
    return res.status(400).json({
      success: false,
      message:
        "User, total amount and order items are required"
    });
  }

  const orderType =
    order_type || "dine_in";

  db.beginTransaction((err) => {
    if (err) {
      console.error(
        "Transaction error:",
        err
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to start order transaction"
      });
    }

    const orderQuery = `
      INSERT INTO orders
      (user_id, total_amount, order_type)
      VALUES (?, ?, ?)
    `;

    db.query(
      orderQuery,
      [
        user_id,
        total_amount,
        orderType
      ],
      (err, orderResult) => {
        if (err) {
          return db.rollback(() => {
            console.error(
              "Order insert error:",
              err
            );

            res.status(500).json({
              success: false,
              message:
                "Failed to create order"
            });
          });
        }

        const orderId =
          orderResult.insertId;

        const itemQuery = `
          INSERT INTO order_items
          (order_id, food_id, quantity, price)
          VALUES ?
        `;

        const itemValues =
          items.map((item) => [
            orderId,
            item.food_id,
            item.quantity,
            item.price
          ]);

        db.query(
          itemQuery,
          [itemValues],
          (err) => {
            if (err) {
              return db.rollback(() => {
                console.error(
                  "Order items insert error:",
                  err
                );

                res.status(500).json({
                  success: false,
                  message:
                    "Failed to save order items"
                });
              });
            }

            db.commit((err) => {
              if (err) {
                return db.rollback(() => {
                  console.error(
                    "Transaction commit error:",
                    err
                  );

                  res.status(500).json({
                    success: false,
                    message:
                      "Failed to complete order"
                  });
                });
              }

              // ==================================
              // ORDER CREATED SUCCESSFULLY
              // ==================================

              res.status(201).json({
                success: true,
                message:
                  "Order placed successfully",
                orderId: orderId,
                status: "pending"
              });

              // ==================================
              // START AUTOMATIC STATUS PROCESS
              // ==================================

              startAutomaticOrderProcess(
                orderId
              );
            });
          }
        );
      }
    );
  });
};


// ==========================================
// GET USER ORDER HISTORY
// ==========================================

const getUserOrders = (req, res) => {
  const { user_id } = req.params;

  if (!user_id) {
    return res.status(400).json({
      success: false,
      message: "User ID is required"
    });
  }

  const query = `
    SELECT
      o.id AS order_id,
      o.user_id,
      o.total_amount,
      o.order_type,
      o.status,
      o.order_date,
      oi.food_id,
      oi.quantity,
      oi.price,
      f.name AS food_name
    FROM orders o
    JOIN order_items oi
      ON o.id = oi.order_id
    JOIN foods f
      ON oi.food_id = f.id
    WHERE o.user_id = ?
    ORDER BY o.order_date DESC
  `;

  db.query(
    query,
    [user_id],
    (err, results) => {
      if (err) {
        console.error(
          "Error fetching orders:",
          err
        );

        return res.status(500).json({
          success: false,
          message:
            "Failed to fetch order history"
        });
      }

      res.json({
        success: true,
        message:
          "Order history fetched successfully",
        orders: results
      });
    }
  );
};


// ==========================================
// UPDATE ORDER STATUS
// ==========================================

const updateOrderStatus = (
  req,
  res
) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowedStatuses = [
    "pending",
    "confirmed",
    "preparing",
    "ready",
    "completed",
    "cancelled"
  ];

  if (!status) {
    return res.status(400).json({
      success: false,
      message:
        "Order status is required"
    });
  }

  if (
    !allowedStatuses.includes(status)
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Invalid order status"
    });
  }

  const query = `
    UPDATE orders
    SET status = ?
    WHERE id = ?
  `;

  db.query(
    query,
    [status, id],
    (err, result) => {
      if (err) {
        console.error(
          "Error updating order status:",
          err
        );

        return res.status(500).json({
          success: false,
          message:
            "Failed to update order status"
        });
      }

      if (
        result.affectedRows === 0
      ) {
        return res.status(404).json({
          success: false,
          message:
            "Order not found"
        });
      }

      res.json({
        success: true,
        message:
          "Order status updated successfully",
        status: status
      });
    }
  );
};


// ==========================================
// GET ALL ORDERS FOR STAFF
// ==========================================

const getAllOrders = (req, res) => {
  const query = `
    SELECT
      o.id AS order_id,
      o.user_id,
      u.name AS customer_name,
      u.email AS customer_email,
      o.total_amount,
      o.order_type,
      o.status,
      o.order_date,
      oi.food_id,
      oi.quantity,
      oi.price,
      f.name AS food_name
    FROM orders o
    JOIN users u
      ON o.user_id = u.id
    JOIN order_items oi
      ON o.id = oi.order_id
    JOIN foods f
      ON oi.food_id = f.id
    ORDER BY o.order_date DESC
  `;

  db.query(
    query,
    (err, results) => {
      if (err) {
        console.error(
          "Error fetching all orders:",
          err
        );

        return res.status(500).json({
          success: false,
          message:
            "Failed to fetch orders"
        });
      }

      res.json({
        success: true,
        message:
          "All orders fetched successfully",
        orders: results
      });
    }
  );
};


// ==========================================
// EXPORT FUNCTIONS
// ==========================================

module.exports = {
  placeOrder,
  getUserOrders,
  updateOrderStatus,
  getAllOrders
};