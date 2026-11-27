const express = require('express');
const router = express.Router();
const labourController = require('../controllers/labourController');

// Worker Roster & Attendance
router.get('/', labourController.getLabourAttendance);
router.post('/', labourController.recordLabour);
router.put('/:id', labourController.updatePaymentStatus);
router.delete('/:id', labourController.deleteLabour);

// Labour Gang Register & Daily Muster (Group B Point 4)
router.get('/gangs', labourController.getLabourGangs);
router.post('/gangs', labourController.createLabourGang);
router.post('/gangs/muster', labourController.recordGangDailyMuster);
router.post('/gangs/muster/:id/disburse', labourController.disburseGangMuster);
router.delete('/gangs/:id', labourController.deleteLabourGang);

module.exports = router;

