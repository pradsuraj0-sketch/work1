const { Client } = require('pg');
require('dotenv').config();

async function init() {
  const connectionString = process.env.DATABASE_URL;
  // Fallback if URL is not parsed properly
  const defaultConnectionString = connectionString.replace(/\/userdb(\?.*)?$/, '/postgres$1');

  console.log("Connecting to PostgreSQL to check for 'userdb'...");
  const client = new Client({ connectionString: defaultConnectionString });
  
  try {
    await client.connect();
    
    // Check if database userdb exists
    const res = await client.query("SELECT 1 FROM pg_database WHERE datname = 'userdb'");
    if (res.rows.length === 0) {
      console.log("Database 'userdb' does not exist. Creating database...");
      await client.query("CREATE DATABASE userdb");
      console.log("Database 'userdb' created successfully.");
    } else {
      console.log("Database 'userdb' already exists.");
    }
  } catch (err) {
    console.error("Error checking/creating database:", err.message);
    console.error("Please ensure PostgreSQL is running and your connection details in .env are correct.");
    process.exit(1);
  } finally {
    await client.end();
  }

  console.log("Connecting to 'userdb' to check for 'users' table...");
  const dbClient = new Client({ connectionString });
  try {
    await dbClient.connect();
    
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        age INTEGER NOT NULL
      );
    `;
    await dbClient.query(createTableQuery);
    console.log("Table 'users' is ready.");
  } catch (err) {
    console.error("Error creating users table:", err.message);
    process.exit(1);
  } finally {
    await dbClient.end();
  }

  console.log("\n🎉 Database bootstrapping completed successfully!");
}

init();
