const mysql = require("mysql2/promise");

async function connectDB(db) {
  try {
    if (db) return db;
    db = mysql.createPool({
      host: "127.0.0.1",
      user: "root",
      password: "",
      database: "retail_store",

      waitForConnections: true,
      queueLimit: 0,
      connectionLimit: 10,
    });

    console.log("DB connected successfully");

    return db;
  } catch (error) {
    console.log(error.message ?? error);
  }
}

module.exports = { connectDB };
