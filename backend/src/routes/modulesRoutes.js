const express = require('express');
const router = express.Router();
const modulesController = require('../controllers/modulesController');

// Vendors
router.get('/vendors', modulesController.getVendors);
router.post('/vendors', modulesController.createVendor);

// Purchase Orders
router.get('/purchase-orders', modulesController.getPurchaseOrders);
router.post('/purchase-orders', modulesController.createPurchaseOrder);
router.patch('/purchase-orders/:id/status', modulesController.updatePurchaseOrderStatus);
router.delete('/purchase-orders/:id', modulesController.deletePurchaseOrder);

// Daily Site Activities (DSR)
router.get('/daily-activities', modulesController.getDailySiteActivities);
router.post('/daily-activities', modulesController.createDailySiteActivity);
router.delete('/daily-activities/:id', modulesController.deleteDailySiteActivity);
router.get('/daily-activity', modulesController.getDailySiteActivities);
router.post('/daily-activity', modulesController.createDailySiteActivity);
router.delete('/daily-activity/:id', modulesController.deleteDailySiteActivity);

// Project Tasks (Gantt)
router.get('/tasks', modulesController.getProjectTasks);
router.post('/tasks', modulesController.createProjectTask);
router.put('/tasks/:id', modulesController.updateProjectTask);
router.patch('/tasks/:id', modulesController.updateProjectTask);
router.delete('/tasks/:id', modulesController.deleteProjectTask);
router.get('/task-gantt', modulesController.getProjectTasks);
router.get('/tasks-gantt', modulesController.getProjectTasks);

// BOQ & Estimates
router.get('/boq', modulesController.getBoqEstimates);
router.post('/boq', modulesController.createBoqEstimate);
router.put('/boq/:id', modulesController.updateBoqEstimate);
router.patch('/boq/:id', modulesController.updateBoqEstimate);
router.delete('/boq/:id', modulesController.deleteBoqEstimate);

// Cash Book
router.get('/cashbook', modulesController.getCashBook);
router.get('/cash-book', modulesController.getCashBook);
router.post('/cashbook', modulesController.createCashBookEntry);
router.post('/cash-book', modulesController.createCashBookEntry);
router.delete('/cashbook/:id', modulesController.deleteCashBookEntry);
router.delete('/cash-book/:id', modulesController.deleteCashBookEntry);

// Safety & Quality
router.get('/safety', modulesController.getSafetyInspections);
router.post('/safety', modulesController.createSafetyInspection);
router.put('/safety/:id', modulesController.updateSafetyInspection);
router.patch('/safety/:id', modulesController.updateSafetyInspection);
router.delete('/safety/:id', modulesController.deleteSafetyInspection);

router.get('/safety-quality', modulesController.getSafetyInspections);
router.post('/safety-quality', modulesController.createSafetyInspection);
router.put('/safety-quality/:id', modulesController.updateSafetyInspection);
router.patch('/safety-quality/:id', modulesController.updateSafetyInspection);
router.delete('/safety-quality/:id', modulesController.deleteSafetyInspection);

// Documents
router.get('/documents', modulesController.getDocuments);
router.post('/documents', modulesController.createDocument);
router.put('/documents/:id', modulesController.updateDocument);
router.patch('/documents/:id', modulesController.updateDocument);
router.delete('/documents/:id', modulesController.deleteDocument);

// Multi-Level Approvals Engine
router.get('/approvals', modulesController.getApprovals);
router.post('/approvals', modulesController.createApproval);
router.patch('/approvals/:id/action', modulesController.actionApproval);
router.put('/approvals/:id/action', modulesController.actionApproval);
router.delete('/approvals/:id', modulesController.deleteApproval);

module.exports = router;
