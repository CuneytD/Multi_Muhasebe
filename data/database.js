// config/database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const UserInfo = require('../models/AyarlarModel/UserInfo');
const GelirModel = require('../models/FinanceModel/GelirModel');
const GiderModel = require('../models/FinanceModel/GiderModel');

// Yeni db oluşturma fonksiyonu
function createNewDatabase(dbMail) {
  const dbPath = path.resolve(__dirname, `./companies/${dbMail}.db`);

  if (!fs.existsSync(path.dirname(dbPath))) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('DB Hatası:', err.message);
    else console.log(`${dbMail}.db oluşturuldu ve bağlandı`);
  });

  // Tabloları kur
 db.serialize(() => {
    UserInfo.createTable(db);
    GelirModel.createTable(db);
    GiderModel.createTable(db);
  });

  return db;
}

module.exports = { createNewDatabase };
