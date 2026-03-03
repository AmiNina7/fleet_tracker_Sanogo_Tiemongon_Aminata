const pool = require('../db');

const login = async (username, password) => {
  const result = await pool.query(
    'SELECT * FROM users WHERE username = $1 AND password = $2',
    [username, password]
  );

  if (result.rows.length === 0) {
    throw new Error('Identifiants incorrects');
  }

  return {
    message: 'Connexion réussie',
    user: { id: result.rows[0].id, username: result.rows[0].username }
  };
};

module.exports = { login };