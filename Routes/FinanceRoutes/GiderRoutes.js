const express = require('express');
const router = express.Router();
const GiderController = require('../../Controllers/FinanceControler/GiderConstroller');
const checkRole = require('../../middleware/checkRole');

// Listeleme
router.get('/', checkRole('superadmin', 'user', 'editor'), GiderController.GiderList);


// Ekleme
router.post('/gider-ekle', checkRole('superadmin', 'user'), GiderController.GiderEkle);


// sillme
router.post('/:id/sil', checkRole('superadmin', 'user'), GiderController.GiderSil);


// Güncelle
router.post('/:id/guncelle',checkRole('superadmin', 'user' ), GiderController.GiderGuncelle);

module.exports = router;