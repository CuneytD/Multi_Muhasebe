// /controller/ayarlar/registerController.js

const bcrypt = require('bcrypt');
const path = require('path');
const masterDb = require('../../data/MasterDB'); // main.db
const { createNewDatabase } = require('../../data/database');
const UserInfo = require('../../models/AyarlarModel/UserInfo');

// sayfayı Renderla Register
exports.RegisterGet = (req, res) => {
  res.render('register');
};

// Register formu ile yeni tenant DB oluştur
exports.UserinfoEkle = (req, res) => {
  const { name, address, mail, password, telephone, taxOffice, taxNumber, description, role } = req.body;

  const hashedPassword = bcrypt.hashSync(password, 10);
  const dbName = `company_${Date.now()}`; // eşsiz db adı
  const dbPath = path.resolve(__dirname, `../../data/companies/${dbName}.db`);

  // 1️⃣ Master DB'ye kaydet
  masterDb.run(
    "INSERT INTO kiraci (email, db_path) VALUES (?, ?)",
    [mail, dbPath],
    (err) => {
      if (err) {
        console.error('Master DB kayıt hatası:', err.message);
        return res.status(500).send('Kayıt sırasında hata oluştu (master DB)');
      }

      // 2️⃣ Yeni tenant DB oluştur
      const tenantDb = createNewDatabase(dbName);

      // 3️⃣ İlk kullanıcıyı (superadmin) bu tenant DB’ye kaydet
      const defaultImage = "/images/default.png";
      const newCompany = new UserInfo(
        null, null, defaultImage, name, address, mail, hashedPassword,
        telephone, taxOffice, taxNumber, description, role || 'superadmin'
      );

      newCompany.save(tenantDb, (err) => {
        if (err) {
          console.error('Tenant DB kayıt hatası:', err.message);
          return res.status(500).send('Kayıt sırasında hata oluştu (tenant DB)');
        }

        res.redirect('/');
      });
    }
  );
};
