const express = require('express');
const router = express.Router();
const staffPayrollController = require('../controllers/staffPayrollController');

// Staff Directory
router.get('/staff', staffPayrollController.getAllStaff);
router.post('/staff', staffPayrollController.createStaff);

// Payroll Disbursals
router.get('/payroll', staffPayrollController.getPayroll);
router.post('/payroll', staffPayrollController.createPayrollSlip);
router.patch('/payroll/:id/status', staffPayrollController.updatePayrollStatus);

// Daily & Monthly Staff Attendance
router.get('/attendance', staffPayrollController.getStaffAttendanceByDate);
router.get('/attendance/monthly', staffPayrollController.getMonthlyStaffAttendance);
router.post('/attendance/mark', staffPayrollController.markStaffAttendance);
router.post('/attendance/holiday', staffPayrollController.declareHoliday);

// Staff Leave Applications (Manager apply -> Super Admin approve/reject)
router.get('/leave', staffPayrollController.getLeaves);
router.post('/leave/apply', staffPayrollController.applyLeave);
router.patch('/leave/:id/status', staffPayrollController.updateLeaveStatus);

module.exports = router;
