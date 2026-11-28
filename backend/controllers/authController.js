const db = require("../config/db");

// Register User
const registerUser = (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required"
    });
  }

  const userRole = role || "customer";

  const checkQuery = "SELECT * FROM users WHERE email = ?";

  db.query(checkQuery, [email], (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Database error"
      });
    }

    if (results.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Email already registered"
      });
    }

    const insertQuery = `
      INSERT INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `;

    db.query(
      insertQuery,
      [name, email, password, userRole],
      (err, result) => {
        if (err) {
          return res.status(500).json({
            success: false,
            message: "Registration failed"
          });
        }

        res.status(201).json({
          success: true,
          message: "User registered successfully",
          userId: result.insertId
        });
      }
    );
  });
};

// Login User
const loginUser = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required"
    });
  }

  const query = `
    SELECT id, name, email, role
    FROM users
    WHERE email = ? AND password = ?
  `;

  db.query(query, [email, password], (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Database error"
      });
    }

    if (results.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    res.json({
      success: true,
      message: "Login successful",
      user: results[0]
    });
  });
};

module.exports = {
  registerUser,
  loginUser
};