const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DbPath = path.resolve(__dirname, "main.db");

// Klasör yoksa oluştur
const dbDir = path.dirname(DbPath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
    console.log('DB klasörü oluşturuldu:', dbDir);
}

// Master DB oluştur veya varsa aç
const masterDb = new sqlite3.Database(DbPath, (err) => {
    if (err) {
        console.error('MasterDB Açma/Oluşturma Hatası:', err.message);
    } else {
        console.log('MasterDb Başarılı bir Şekilde Açıldı/Oluşturuldu');
        // Kiracı tablosunu oluştur (yoksa)
        masterDb.run(`
            CREATE TABLE IF NOT EXISTS kiraci (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE,
                db_path TEXT
            )
        `, (err) => {
            if (err) console.error('kiraci tablosu oluşturulamadı:', err.message);
            else console.log('kiraci tablosu hazır.');
        });
    }
});

module.exports = masterDb;
