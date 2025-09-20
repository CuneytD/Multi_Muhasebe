const sqlite3 = require("sqlite3").verbose();


class UserInfo {
  constructor(id, parent_id, imageurl, name, address, mail, password, telephone, taxOffice, taxNumber, description,role ) {
    this.id = id;
    this.parent_id = parent_id;
    this.imageurl = imageurl;
    this.name = name;
    this.address = address;
    this.mail = mail;
    this.password = password;
    this.telephone = telephone;
    this.taxOffice = taxOffice;
    this.taxNumber = taxNumber;
    this.description = description;
    this.role = role;  
    
  }

  static createTable(db, callback) {
    db.run(`
      CREATE TABLE IF NOT EXISTS user (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        parent_id INTEGER,
        imageurl TEXT,
        name TEXT,
        address TEXT,
        mail TEXT NOT NULL,
        password TEXT NOT NULL,        
        telephone TEXT,
        taxOffice TEXT,
        taxNumber TEXT,
        description TEXT,
        role TEXT CHECK(role IN ('user', 'editor', 'superadmin')) NOT NULL,
        FOREIGN KEY (parent_id) REFERENCES user(id)   
        
      )
    `, callback );
  }

  save(db, callback) {
    db.run(
      `INSERT INTO user (parent_id, imageurl, name, address, mail, password,  telephone, taxOffice, taxNumber,  description, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`,
       [this.parent_id, this.imageurl, this.name, this.address, this.mail, this.password, this.telephone, this.taxOffice, this.taxNumber, this.description, this.role ],
      callback
    );
  }

  static getAll(db, callback) {
    db.all(`SELECT * FROM user`, [], callback);
  }
}

module.exports = UserInfo;
