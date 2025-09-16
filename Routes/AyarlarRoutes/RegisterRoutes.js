const express = require("express");
const router = express.Router();
const RegisterController = require('../../Controllers/AyarlarController/RegisterControler');


// Kayıt sayfasını göster
router.get('/', RegisterController.RegisterGet);


router.post('/ekle', RegisterController.UserinfoEkle);

module.exports = router;