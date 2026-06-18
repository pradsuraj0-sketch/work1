const { Pool } = require('pg');
require('dotenv').config();

console.log("Attempting database connection to:", process.env.DATABASE_URL);
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.log("DATABASE ERROR DETECTED:");
    console.log(err.message);
    console.log(err.stack);
  } else {
    console.log("DATABASE CONNECTION SUCCESSFUL!");
    console.log(res.rows[0]);
  }
  pool.end();
});
