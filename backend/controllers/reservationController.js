const db = require("../config/db");

// ==========================================
// GET AVAILABLE TABLES
// ==========================================

const getAvailableTables = (req, res) => {
  const {
    reservation_date,
    reservation_time,
    number_of_people
  } = req.query;

  if (
    !reservation_date ||
    !reservation_time ||
    !number_of_people
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Date, time and number of people are required"
    });
  }

  const query = `
    SELECT *
    FROM restaurant_tables
    WHERE capacity >= ?
    AND status = 'available'
    AND id NOT IN (
      SELECT table_id
      FROM reservations
      WHERE reservation_date = ?
      AND reservation_time = ?
      AND status != 'cancelled'
    )
    ORDER BY capacity ASC
  `;

  db.query(
    query,
    [
      Number(number_of_people),
      reservation_date,
      reservation_time
    ],
    (err, results) => {
      if (err) {
        console.error(
          "Get available tables error:",
          err
        );

        return res.status(500).json({
          success: false,
          message: "Server error"
        });
      }

      res.json({
        success: true,
        tables: results
      });
    }
  );
};

// ==========================================
// CREATE RESERVATION
// ==========================================

const createReservation = (req, res) => {
  const {
    user_id,
    table_id,
    date,
    time,
    number_of_people
  } = req.body;

  if (
    !user_id ||
    !table_id ||
    !date ||
    !time ||
    !number_of_people
  ) {
    return res.status(400).json({
      success: false,
      message:
        "All reservation details are required"
    });
  }

  // Check table
  const tableQuery = `
    SELECT *
    FROM restaurant_tables
    WHERE id = ?
  `;

  db.query(
    tableQuery,
    [table_id],
    (err, tables) => {
      if (err) {
        console.error(
          "Check table error:",
          err
        );

        return res.status(500).json({
          success: false,
          message: "Server error"
        });
      }

      if (tables.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Table not found"
        });
      }

      // Check table capacity
      if (
        Number(tables[0].capacity) <
        Number(number_of_people)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Selected table cannot accommodate the number of people"
        });
      }

      // Check existing reservation
      const checkQuery = `
        SELECT id
        FROM reservations
        WHERE table_id = ?
        AND reservation_date = ?
        AND reservation_time = ?
        AND status != 'cancelled'
      `;

      db.query(
        checkQuery,
        [
          table_id,
          date,
          time
        ],
        (err, existing) => {
          if (err) {
            console.error(
              "Check reservation error:",
              err
            );

            return res.status(500).json({
              success: false,
              message: "Server error"
            });
          }

          if (existing.length > 0) {
            return res.status(400).json({
              success: false,
              message:
                "This table is already reserved for the selected date and time"
            });
          }

          // Create reservation
          const insertQuery = `
            INSERT INTO reservations
            (
              user_id,
              table_id,
              reservation_date,
              reservation_time,
              number_of_people,
              status
            )
            VALUES (?, ?, ?, ?, ?, 'confirmed')
          `;

          db.query(
            insertQuery,
            [
              user_id,
              table_id,
              date,
              time,
              number_of_people
            ],
            (err, result) => {
              if (err) {
                console.error(
                  "Create reservation error:",
                  err
                );

                return res.status(500).json({
                  success: false,
                  message: "Server error"
                });
              }

              res.status(201).json({
                success: true,
                message:
                  "Table reserved successfully",
                reservationId:
                  result.insertId
              });
            }
          );
        }
      );
    }
  );
};

// ==========================================
// GET USER RESERVATIONS
// ==========================================

const getUserReservations = (
  req,
  res
) => {
  const { user_id } = req.params;

  const query = `
    SELECT
      r.id,
      r.user_id,
      r.table_id,
      r.reservation_date,
      r.reservation_time,
      r.number_of_people,
      r.status,
      t.table_number,
      t.capacity
    FROM reservations r
    JOIN restaurant_tables t
      ON r.table_id = t.id
    WHERE r.user_id = ?
    ORDER BY
      r.reservation_date DESC,
      r.reservation_time DESC
  `;

  db.query(
    query,
    [user_id],
    (err, results) => {
      if (err) {
        console.error(
          "Get user reservations error:",
          err
        );

        return res.status(500).json({
          success: false,
          message: "Server error"
        });
      }

      res.json({
        success: true,
        reservations: results
      });
    }
  );
};

// ==========================================
// CANCEL RESERVATION
// ==========================================

const cancelReservation = (
  req,
  res
) => {
  const { id } = req.params;

  const query = `
    UPDATE reservations
    SET status = 'cancelled'
    WHERE id = ?
  `;

  db.query(
    query,
    [id],
    (err, result) => {
      if (err) {
        console.error(
          "Cancel reservation error:",
          err
        );

        return res.status(500).json({
          success: false,
          message: "Server error"
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message:
            "Reservation not found"
        });
      }

      res.json({
        success: true,
        message:
          "Reservation cancelled successfully"
      });
    }
  );
};

// ==========================================
// EXPORT
// ==========================================

module.exports = {
  getAvailableTables,
  createReservation,
  getUserReservations,
  cancelReservation
};