const vehicleService = require('../services/vehicleService');

const getAll = async (req, res) => {
  try {
    const vehicles = await vehicleService.getAll();
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOne = async (req, res) => {
  try {
    const vehicle = await vehicleService.getOne(req.params.id);
    res.json(vehicle);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

const create = async (req, res) => {
  try {
    const { name, plate, driver_name, type, color } = req.body;
    const vehicle = await vehicleService.create(name, plate, driver_name, type, color);
    res.status(201).json(vehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const update = async (req, res) => {
  try {
    const { name, plate, status, driver_name, type, color } = req.body;
    const vehicle = await vehicleService.update(req.params.id, name, plate, status, driver_name, type, color);
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const remove = async (req, res) => {
  try {
    await vehicleService.remove(req.params.id);
    res.json({ message: 'Véhicule supprimé' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAll, getOne, create, update, remove };