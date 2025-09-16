const express = require('express');
const router = express.Router();
const contactController = require('../../Controllers/FinanceControler/contactContaroller');
const checkRole = require('../../middleware/checkRole');




// render etme
router.get('/',checkRole('superadmin', 'user', 'editor'), contactController.getContact);

// Gönderme
router.post('/gonder',checkRole('superadmin', 'user', 'editor'), contactController.postContact);



module.exports = router;