const express = require('express');
const router = express.Router();
const GelirController = require('../../Controllers/FinanceControler/GelirController');
const checkRole = require('../../middleware/checkRole');

// Listeleme
router.get('/', checkRole('superadmin', 'user', 'editor'), GelirController.GelirList);


// Ekleme
router.post('/gelir-ekle',checkRole('superadmin', 'user'), GelirController.GelirEkle);


// sillme
router.post('/:id/sil',checkRole('superadmin', 'user'), GelirController.GelirSil);


// Güncelle
router.post('/:id/guncelle',checkRole('superadmin', 'user'), GelirController.GelirGuncelle);

module.exports = router;