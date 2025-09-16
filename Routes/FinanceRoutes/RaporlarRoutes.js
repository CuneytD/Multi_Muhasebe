const express = require('express');
const router = express.Router();
const RaporlarConstrollr = require('../../Controllers/FinanceControler/RaporlarController')
const checkRole = require('../../middleware/checkRole');



router.get('/', checkRole('superadmin', 'user', 'editor'), RaporlarConstrollr.getRaporList);


module.exports = router;