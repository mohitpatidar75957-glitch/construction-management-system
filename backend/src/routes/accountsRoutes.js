const express = require('express');
const router = express.Router();
const accountsController = require('../controllers/accountsController');

router.get('/overview', accountsController.getAccountsOverview);
router.get('/next-invoice', accountsController.getNextInvoiceNumber);
router.post('/transactions', accountsController.createTransaction);

// Client Invoices & Tax Billing Routes
router.get('/invoices', accountsController.getClientInvoices);
router.post('/invoices', accountsController.createClientInvoice);
router.put('/invoices/:id', accountsController.updateClientInvoice);
router.patch('/invoices/:id', accountsController.updateClientInvoice);
router.post('/invoices/:id/payment', accountsController.recordInvoicePayment);
router.delete('/invoices/:id', accountsController.deleteClientInvoice);

// Retention Money & Security Deposits Register (Group B Point 3)
router.get('/retention', accountsController.getRetentionDeposits);
router.post('/retention', accountsController.createRetentionDeposit);
router.post('/retention/:id/release', accountsController.releaseRetentionDeposit);
router.delete('/retention/:id', accountsController.deleteRetentionDeposit);

// Subcontractor Measurement Book & RA Work Slips (Group B Point 5)
router.get('/measurements', accountsController.getSubcontractorMeasurements);
router.post('/measurements', accountsController.createSubcontractorMeasurement);
router.post('/measurements/:id/settle', accountsController.settleSubcontractorMeasurement);
router.delete('/measurements/:id', accountsController.deleteSubcontractorMeasurement);

// Petty Cash Imprest Register & Site Vouchers (Group B Point 7 / Master Plan Point 14)
router.get('/cash-book', accountsController.getCashBookEntries);
router.post('/cash-book', accountsController.createCashBookEntry);
router.post('/cash-book/:id/verify', accountsController.verifyCashBookEntry);
router.delete('/cash-book/:id', accountsController.deleteCashBookEntry);

module.exports = router;

