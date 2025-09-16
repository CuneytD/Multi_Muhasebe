const UserInfo = require("../../models/AyarlarModel/UserInfo");
const bcrypt = require("bcrypt");
const db = require('../../data/database');



// Kullanıcı Listele
exports.getList = (req,res) => {   

    UserInfo.getAll (db, (err, userB) => {
        if(err){
        return console.error('Listelemede Hata oluştu' + err.message);            
        }
        res.render('createusers', { userB ,  session: req.session } );
    });
};

// Kullanıcı Ekleme

exports.postAltUserEkle = (req,res) => {

    if (!req.session.user) {
        return res.redirect('/login');
    }

    const { name, address, mail, password, telephone, description, role } = req.body;

    const isPassword = bcrypt.hashSync(password, 10);
    const parent_id = req.session.user.id
    const imageurl =  req.file ? "/uploads/" + req.file.filename : "/images/default.png";

    const newUserInfo = new UserInfo( null, parent_id, imageurl, name, address, mail, isPassword, telephone, null, null, description, role)

    newUserInfo.save(db, (err) => {
        if(err) {
            console.error('id Eklenemedi:', err);
            return res.status(500).send('Kayıt eklenemedi' + err.message);
        }
        res.redirect('/createusers');
    });
    
}

// Güncelleme 
exports.postAltUserGuncel =(req,res) => {
     if (!req.session.user) return res.redirect('/login');


    const {id } = req.params;
    const {name, address, mail, password, telephone, description, role } = req.body;
    
    const parent_id = req.session.user.id;
    const hashedPassword = bcrypt.hashSync(password, 10);
    const imageurl = req.file ? "/uploads/" + req.file.filename : "/images/default.png";



    db.run('UPDATE user SET  imageurl = ?, name = ?, address = ?, mail = ?, password = ? , telephone = ?, description = ?, role = ? WHERE id = ? AND parent_id = ?', [imageurl, name, address, mail, hashedPassword, telephone, description, role, id, parent_id ], 
        function (err) {
            if(err) {
                console.error('Güncelleme sırasında hata oluştu' +  err.message);
            }
            return res.redirect('/createusers');
    });    
};

// Silme 

exports.AltUserSil = (req,res) => {
    const {id} = req.params;
    db.run('DELETE FROM user WHERE id = ?', [id], function(err) {
        if(err) {
           return res.status(500).send('Kaullanıcı silinemedi: ' + err.message);
        }
        else{
            res.redirect('/createusers');
        }
    });
}



