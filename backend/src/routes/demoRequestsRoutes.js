const express = require('express');
const router = express.Router();
const demoRequestsController = require('../controllers/demoRequestsController');

router.get('/', demoRequestsController.getDemoRequests);
router.post('/', demoRequestsController.createDemoRequest);
router.patch('/:id', demoRequestsController.updateDemoRequestStatus);
router.delete('/:id', demoRequestsController.deleteDemoRequest);

module.exports = router;
