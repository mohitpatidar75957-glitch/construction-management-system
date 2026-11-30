const express = require('express');
const router = express.Router();
const usersController = require('../controllers/usersController');

// Authentication
router.post('/login', usersController.login);

// CRUD
router.get('/', usersController.getAllUsers);
router.get('/:id', usersController.getUserById);
router.post('/', usersController.createUser);
router.put('/:id', usersController.updateUser);
router.put('/:id/permissions', usersController.updatePermissions);
router.delete('/:id', usersController.deleteUser);

module.exports = router;
