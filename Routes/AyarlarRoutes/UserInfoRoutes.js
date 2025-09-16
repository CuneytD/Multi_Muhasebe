const express = require('express');
const router = express.Router();
const UserinfoController = require('../../Controllers/AyarlarController/UserinfoController');
// Multer upload middleware
const upload = require('../../middleware/upload'); // senin upload.js dosyan


const checkRole = require('../../middleware/checkRole');



// Süper Kullanıcı 

// Listele
router.get('/',checkRole('superadmin', 'user', 'editor'), UserinfoController.ListCompany);

// Güncelle
router.post('/:id/guncelle',
    checkRole('superadmin', 'user'),
     upload.single('profilePic'),
     UserinfoController.UpdateSuperUser);





module.exports = router;