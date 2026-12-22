const express = require('express');
const router = express.Router();
const companiesController = require('../controllers/companiesController');

router.get('/payments', companiesController.getCompanyPayments);
router.get('/:id/status', companiesController.checkCompanyStatus);
router.get('/', companiesController.getAllCompanies);
router.post('/', companiesController.createCompany);
router.put('/:id', companiesController.updateCompany);
router.delete('/:id', companiesController.deleteCompany);
router.patch('/:id/renew', companiesController.renewCompany);
router.patch('/:id/status', companiesController.updateCompanyStatus);
router.patch('/:id/reset-password', companiesController.resetOwnerPassword);
router.post('/:id/impersonate', companiesController.impersonateCompany);

module.exports = router;
