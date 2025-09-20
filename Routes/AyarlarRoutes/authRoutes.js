const express = require("express");
const router = express.Router();
const authController = require("../../Controllers/AyarlarController/authController");
const checkRole = require('../../middleware/checkRole');
const authMiddleware = require('../../middleware/auth');

// Giriş sayfası
router.get("/", authController.getLogin);

// Giriş işlemi
router.post("/", authController.postLogin);

// Home sayfası
router.get("/home", 
    authMiddleware,
    checkRole('superadmin', 'user', 'editor'), 
    authController.getHome
);

// Çıkış işlemi
router.get("/logout", authController.logout);

module.exports = router;
