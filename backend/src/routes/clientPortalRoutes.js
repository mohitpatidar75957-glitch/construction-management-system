const express = require('express');
const router = express.Router();
const clientPortalController = require('../controllers/clientPortalController');

// Client Login (Independent from system staff users)
router.post('/login', clientPortalController.clientLogin);

// Client & Building Units CRUD in client_portal table
router.get('/clients', clientPortalController.getAllClients);
router.get('/clients/:id', clientPortalController.getClientById);
router.post('/clients', clientPortalController.createClient);
router.put('/clients/:id', clientPortalController.updateClient);
router.delete('/clients/:id', clientPortalController.deleteClient);

module.exports = router;
