const express = require('express');
const router = express.Router();

// Controller
const CreateUserController = require('../../Controllers/AyarlarController/CreateUserController');

// Multer upload middleware
const upload = require('../../middleware/upload'); // senin upload.js dosyan

// Role kontrol
const checkRole = require('../../middleware/checkRole');

// Kullanıcıları listele
router.get('/', checkRole('superadmin', 'user', 'editor'), CreateUserController.getList);

// Kullanıcı ekle
router.post(
  '/ekle',
  checkRole('superadmin', 'user'),
  upload.single('profilePic'), // formdaki name="profilePic" ile eşleşmeli
  CreateUserController.postAltUserEkle
);

// Kullanıcı sil
router.post('/:id/sil', checkRole('superadmin', 'user'), CreateUserController.AltUserSil);

// Kullanıcı güncelle
router.post('/:id/guncelle', 
  checkRole('superadmin', 'user'), 
  upload.single('profilePic'), 
  CreateUserController.postAltUserGuncel);

module.exports = router;
