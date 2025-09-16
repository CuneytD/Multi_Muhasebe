// /controller/ayarlar/registerController.js

const UserInfo = require('../../models/AyarlarModel/UserInfo');
const db = require('../../data/database');
const bcrypt = require('bcrypt');



// sayfayı Renderla Register
exports.RegisterGet = (req,res) => {
  res.render('register');
};



// /Register Super Kullanıcı Kayıt Ekleme 
exports.UserinfoEkle = (req,res) => {
  const { name, address, mail, password, telephone, taxOffice, taxNumber, description,role  } = req.body;
  
  const ispassword = bcrypt.hashSync(password, 10);
  const isRole = role || 'superadmin';
   const defaultImage = "/images/default.png";

  const newCompany = new UserInfo(null, null, defaultImage, name, address, mail,ispassword, telephone, taxOffice, taxNumber, description, isRole);

  newCompany.save(db, (err) => {
    if(err){
      console.error('Kullanıcı Eklenirken Bir Hata Oluştu:', err.message);
      return res.status(500).send('Kulanıcı eklenirken hata oluştu');
    }
    res.redirect('/');
  });
};



