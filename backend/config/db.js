
const mysql = require("mysql2");
const fs = require("fs");
const path = require("path");

// ==========================================
// DATABASE CONFIGURATION
// ==========================================

const isCloudDatabase =
  process.env.DB_SSL === "true";

// ==========================================
// SSL CONFIGURATION
// ==========================================

let sslConfig;

if (isCloudDatabase) {
  const certificatePath = path.resolve(
    __dirname,
    "..",
    process.env.DB_SSL_CA_PATH || "certs/isrgrootx1.pem"
  );

  if (!fs.existsSync(certificatePath)) {
    throw new Error(
      `Database CA certificate not found: ${certificatePath}`
    );
  }

  sslConfig = {
    ca: fs.readFileSync(certificatePath),
    rejectUnauthorized: true
  };
}

// ==========================================
// MYSQL CONNECTION
// ==========================================

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",

  user: process.env.DB_USER || "root",

  password: process.env.DB_PASSWORD || "",

  database: process.env.DB_NAME || "dinemind_db",

  port: Number(process.env.DB_PORT || 3306),

  ...(sslConfig ? { ssl: sslConfig } : {})
});

// ==========================================
// CONNECT DATABASE
// ==========================================

db.connect((err) => {
  if (err) {
    console.error(
      "Database connection failed:",
      err.message
    );

    return;
  }

  console.log(
    isCloudDatabase
      ? "TiDB Cloud connected successfully!"
      : "Local MySQL connected successfully!"
  );
});

module.exports = db;
