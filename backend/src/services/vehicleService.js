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

const create = async (name, plate, driver_name, type, color) => {
  const result = await pool.query(
    `INSERT INTO vehicles 
    (name, plate, driver_name, type, color, status) 
    VALUES ($1, $2, $3, $4, $5, 'active') 
    RETURNING *`,
    [name, plate, driver_name, type, color]
  );
  return result.rows[0];
};

const update = async (id, name, plate, driver_name, type, color, status) => {
  const result = await pool.query(
    `UPDATE vehicles 
     SET name=$1, plate=$2, driver_name=$3, type=$4, color=$5, status=$6 
     WHERE id=$7 
     RETURNING *`,
    [name, plate, driver_name, type, color, status, id]
  );
  return result.rows[0];
};

const remove = async (id) => {
  await pool.query('DELETE FROM vehicles WHERE id = $1', [id]);
};

module.exports = { getAll, getOne, create, update, remove };