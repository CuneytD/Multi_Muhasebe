const express = require('express');
const router = express.Router();
const GrafikReportController = require('../../Controllers/FinanceControler/GrafikReportController');
const checkRole = require('../../middleware/checkRole');

// Listeleme
router.get('/', checkRole('superadmin', 'user', 'editor'), GrafikReportController.getWeeklyExpenses);




module.exports = router;