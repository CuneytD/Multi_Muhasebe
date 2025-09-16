// config/database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const UserInfo = require('../models/AyarlarModel/UserInfo');


const GelirModel = require('../models/FinanceModel/GelirModel');
const GiderModel = require('../models/FinanceModel/GiderModel');







const dbPath = path.resolve(__dirname, './companies/main.db');

// DB dosyası yoksa bilgi verelim
if (!fs.existsSync(dbPath)) {
  console.log('main.db bulunamadı, oluşturuluyor...');
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error('DB Bağlantı Hatası:', err.message);
  else console.log('DB Bağlantısı Başarılı');
});

UserInfo.createTable(db);


GelirModel.createTable(db);
GiderModel.createTable(db);






//Tüm tabloları Database.js dosyasında oluşturun.

module.exports = db;