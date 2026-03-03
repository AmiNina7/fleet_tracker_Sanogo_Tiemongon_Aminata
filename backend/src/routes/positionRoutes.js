const express = require('express');
const router = express.Router();
const positionController = require('../controllers/positionController');

router.post('/', positionController.addPosition);
router.get('/:vehicleId/history', positionController.getHistory);
router.get('/nearby', positionController.getNearby);
router.get('/closest', positionController.getClosest);

module.exports = router;