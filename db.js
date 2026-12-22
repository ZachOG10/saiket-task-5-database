require('dotenv').config();
const { Pool } = require('pg');

// A pool keeps several database connections open and reuses them
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Render requires an encrypted connection
});

module.exports = pool;
