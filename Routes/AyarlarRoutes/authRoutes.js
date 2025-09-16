const express = require("express");
const router = express.Router();
const authController = require("../../Controllers/AyarlarController/authController");

const checkRole = require('../../middleware/checkRole');
const upload = require('../../middleware/upload'); // senin upload.js dosyan
// Giriş sayfası
router.get("/",
    upload.single('profilePic'),
    authController.getLogin);

// Giriş işlemi
router.post("/",
    upload.single('profilePic'),
    authController.postLogin);


// Home sayfası
router.get("/home", 
    checkRole('superadmin', 'user', 'editor'), 
    upload.single('profilePic'),
    authController.getHome);

// Çıkış işlemi
router.get("/logout", authController.logout);


module.exports = router;
