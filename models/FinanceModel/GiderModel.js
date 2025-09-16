const sqlite3 = require('sqlite3').verbose();

class GiderModel {
    constructor(id, gider_name, gider_price, gider_kdv, gider_net_price, gider_tip, gider_faturano, odeme_tarihi, description, isActive) {
        this.id = id;
        this.gider_name = gider_name;
        this.gider_price = gider_price;
        this.gider_kdv = gider_kdv;
        this.gider_net_price = gider_net_price;
        this.gider_tip = gider_tip;
        this.gider_faturano = gider_faturano;
        this.odeme_tarihi = odeme_tarihi;        
        this.description = description;
        this.isActive = isActive;
    }


    static createTable(db) {
        db.run('CREATE TABLE IF NOT EXISTS company_gider (id INTEGER PRIMARY KEY AUTOINCREMENT,                                                         gider_name TEXT,                                                        gider_price REAL NOT NULL,                                                       gider_kdv REAL,                                                     gider_net_price REAL,                                                     gider_tip TEXT,                                                     gider_faturano TEXT,                                                    odeme_tarihi DATE NOT NULL,                                             description TEXT,                                                           isActive INTEGER DEFAULT 1,                                             created_at DATETIME DEFAULT CURRENT_TIMESTAMP)');
    }

    save(db, callback) {
        db.run('INSERT INTO company_gider (gider_name, gider_price, gider_kdv, gider_net_price, gider_tip, gider_faturano, odeme_tarihi, description, isActive) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', 
            [this.gider_name, this.gider_price, this.gider_kdv, this.gider_net_price, this.gider_tip, this.gider_faturano, this.odeme_tarihi, this.description, this.isActive], callback);
    }

    static getAll(db, callback) {
        db.all('SELECT * FROM company_gider', [], callback);
    }

}

module.exports = GiderModel;