const UserInfo = require('../../models/AyarlarModel/UserInfo');
const bcrypt = require('bcrypt');
const sqlite3 = require('sqlite3').verbose();

// Tablo Listele
exports.ListCompany = (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  const tenantDb = new sqlite3.Database(req.session.user.db_path);

  UserInfo.getAll(tenantDb, (err, userA) => {
    if (err) return console.error('Kullanıcı Bulunamadı:', err.message);
    res.render('userinfo', { userA, session: req.session });
  });
};

// Güncelleme
exports.UpdateSuperUser = async (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  try {
    const tenantDb = new sqlite3.Database(req.session.user.db_path);

    const { id } = req.params;
    const { name, address, mail, password, telephone, taxOffice, taxNumber, description } = req.body;

    // Yeni şifre girilmişse hashle
    let hashedPassword;
    if (password && password.trim() !== "") {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    // Resim yüklenmediyse eski resim kalsın
    const imageurl = req.file ? "/uploads/" + req.file.filename : req.body.oldImage;

    // Sorgu: şifre varsa güncelle, yoksa dokunma
    let query, params;
    if (hashedPassword) {
      query = `UPDATE user 
               SET parent_id = NULL, imageurl = ?, name = ?, address = ?, mail = ?, 
                   password = ?, telephone = ?, taxOffice = ?, taxNumber = ?, description = ?
               WHERE id = ?`;
      params = [imageurl, name, address, mail, hashedPassword, telephone, taxOffice, taxNumber, description, id];
    } else {
      query = `UPDATE user 
               SET parent_id = NULL, imageurl = ?, name = ?, address = ?, mail = ?, 
                   telephone = ?, taxOffice = ?, taxNumber = ?, description = ?
               WHERE id = ?`;
      params = [imageurl, name, address, mail, telephone, taxOffice, taxNumber, description, id];
    }

    tenantDb.run(query, params, function (err) {
      if (err) {
        console.error("User Güncelleme Hatası:", err.message);
        return res.status(500).send("Güncelleme yapılamadı");
      }
      res.redirect("/userinfo");
    });

  } catch (err) {
    console.error("Hashleme Hatası:", err.message);
    res.status(500).send("Şifre güncellenemedi");
  }
};
