const sqlite3 = require('sqlite3').verbose();

 
class GelirModel {
    constructor(id, gelir_name, gelir_tutar, description, gelir_tarih, isActive) {
        this.id = id;
        this.gelir_name = gelir_name;
        this.gelir_tutar = gelir_tutar;
        this.description = description;
        this.gelir_tarih = gelir_tarih;
        this.isActive = isActive;
    }

    static createTable(db) {
        db.run(`CREATE TABLE IF NOT EXISTS gelir (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            gelir_name TEXT NOT NULL,
            gelir_tutar REAL NOT NULL,
            description TEXT,
            gelir_tarih TEXT NOT NULL,
            isActive INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
    }

    save(db, callback) {
        db.run('INSERT INTO gelir (gelir_name, gelir_tutar, description, gelir_tarih, isActive) VALUES (?, ?, ?, ?, ?)', 
            [this.gelir_name, this.gelir_tutar, this.description, this.gelir_tarih, this.isActive], callback);
    }   

    static getAll(db, callback) {
        db.all('SELECT * FROM gelir', [], callback);
    }
}

module.exports = GelirModel;