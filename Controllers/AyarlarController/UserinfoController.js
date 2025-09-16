
const UserInfo = require('../../models/AyarlarModel/UserInfo');
const db = require('../../data/database');
const bcrypt = require('bcrypt');



// Tablo Listele

exports.ListCompany = (req,res) => {
  UserInfo.getAll (db, (err, userA ) => {
    if(err) return console.error('Kullanıcı Bulunamadı:' , err.message);
    
    res.render('userinfo', { userA, session: req.session });   
    
  });
};

//Güncelleme

exports.UpdateSuperUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, mail, password, telephone, taxOffice, taxNumber, description } = req.body;

    // Eğer yeni şifre girilmişse hashle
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

    db.run(query, params, function (err) {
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

 