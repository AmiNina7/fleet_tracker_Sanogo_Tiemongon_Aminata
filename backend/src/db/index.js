const { Pool } = require('pg');
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

// Pool de connexions vers PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Test de connexion
pool.connect((err) => {
  if (err) {
    console.error(' Erreur connexion DB :', err.message);
  } else {
    console.log('Connecté à PostgreSQL');
  }
});

module.exports = pool;