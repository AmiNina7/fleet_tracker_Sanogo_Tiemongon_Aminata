const pool = require('../db');

const getAll = async () => {
  const result = await pool.query('SELECT * FROM vehicles ORDER BY created_at DESC');
  return result.rows;
};

const getOne = async (id) => {
  const result = await pool.query('SELECT * FROM vehicles WHERE id = $1', [id]);
  if (result.rows.length === 0) throw new Error('Véhicule introuvable');
  return result.rows[0];
};

const create = async (name, plate) => {
  const result = await pool.query(
    'INSERT INTO vehicles (name, plate) VALUES ($1, $2) RETURNING *',
    [name, plate]
  );
  return result.rows[0];
};

const update = async (id, name, plate, status) => {
  const result = await pool.query(
    'UPDATE vehicles SET name = $1, plate = $2, status = $3 WHERE id = $4 RETURNING *',
    [name, plate, status, id]
  );
  return result.rows[0];
};

const remove = async (id) => {
  await pool.query('DELETE FROM vehicles WHERE id = $1', [id]);
};

module.exports = { getAll, getOne, create, update, remove };