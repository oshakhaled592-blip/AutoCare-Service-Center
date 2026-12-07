
require("dotenv").config();

const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    serverPublicKey: fs.readFileSync(
        path.join(__dirname, "public_key.pem")
    ),

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = db;
