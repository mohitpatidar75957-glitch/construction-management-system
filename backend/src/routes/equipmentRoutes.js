const express = require('express');
const router = express.Router();
const equipmentController = require('../controllers/equipmentController');

router.get('/', equipmentController.getAllEquipment);
router.post('/', equipmentController.addEquipment);
router.put('/:id', equipmentController.updateEquipmentStatus);
router.delete('/:id', equipmentController.deleteEquipment);

// Diesel Issue & Hour Meter Tracker (Group B Point 6)
router.get('/diesel', equipmentController.getDieselLogs);
router.post('/diesel', equipmentController.createDieselLog);
router.delete('/diesel/:id', equipmentController.deleteDieselLog);

// Machinery Breakdown & Downtime Log (Group B Point 6)
router.get('/breakdown', equipmentController.getBreakdownLogs);
router.post('/breakdown', equipmentController.createBreakdownLog);
router.post('/breakdown/:id/resolve', equipmentController.resolveBreakdownLog);
router.delete('/breakdown/:id', equipmentController.deleteBreakdownLog);

module.exports = router;

