const pool = require('../db');

// Ajouter une position GPS
const addPosition = async (vehicle_id, latitude, longitude) => {
  const result = await pool.query(
    `INSERT INTO positions (vehicle_id, location) 
     VALUES ($1, ST_SetSRID(ST_MakePoint($3, $2), 4326)) 
     RETURNING *`,
    [vehicle_id, latitude, longitude]
  );
  return result.rows[0];
};

// Historique des positions d'un véhicule
const getHistory = async (vehicleId) => {
  const result = await pool.query(
    `SELECT id, vehicle_id, 
     ST_Y(location::geometry) as latitude,
     ST_X(location::geometry) as longitude,
     recorded_at
     FROM positions 
     WHERE vehicle_id = $1 
     ORDER BY recorded_at ASC`,
    [vehicleId]
  );
  return result.rows;
};

// Véhicules dans un rayon (en mètres)
const getNearby = async (latitude, longitude, radius) => {
  const result = await pool.query(
    `SELECT v.*, 
     ST_Y(p.location::geometry) as latitude,
     ST_X(p.location::geometry) as longitude,
     ST_Distance(p.location, ST_SetSRID(ST_MakePoint($2, $1), 4326)) as distance
     FROM vehicles v
     JOIN positions p ON p.vehicle_id = v.id
     WHERE ST_DWithin(
       p.location,
       ST_SetSRID(ST_MakePoint($2, $1)::geography, 4326),
       $3
     )
     ORDER BY distance`,
    [latitude, longitude, radius]
  );
  return result.rows;
};

// Véhicule le plus proche
const getClosest = async (latitude, longitude) => {
  const result = await pool.query(
    `SELECT v.*, 
     ST_Y(p.location::geometry) as latitude,
     ST_X(p.location::geometry) as longitude,
     ST_Distance(p.location, ST_SetSRID(ST_MakePoint($2, $1), 4326)) as distance
     FROM vehicles v
     JOIN positions p ON p.vehicle_id = v.id
     ORDER BY p.location <-> ST_SetSRID(ST_MakePoint($2, $1)::geography, 4326)
     LIMIT 1`,
    [latitude, longitude]
  );
  return result.rows[0];
};

module.exports = { addPosition, getHistory, getNearby, getClosest };