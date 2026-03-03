const positionService = require('../services/positionService');

const addPosition = async (req, res) => {
  try {
    const { vehicle_id, latitude, longitude } = req.body;
    const position = await positionService.addPosition(vehicle_id, latitude, longitude);
    res.status(201).json(position);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getHistory = async (req, res) => {
  try {
    const history = await positionService.getHistory(req.params.vehicleId);
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getNearby = async (req, res) => {
  try {
    const { latitude, longitude, radius } = req.query;
    const vehicles = await positionService.getNearby(latitude, longitude, radius);
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getClosest = async (req, res) => {
  try {
    const { latitude, longitude } = req.query;
    const vehicle = await positionService.getClosest(latitude, longitude);
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addPosition, getHistory, getNearby, getClosest };