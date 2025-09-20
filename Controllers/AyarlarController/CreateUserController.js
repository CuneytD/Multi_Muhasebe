const UserInfo = require("../../models/AyarlarModel/UserInfo");
const bcrypt = require("bcrypt");
const sqlite3 = require("sqlite3").verbose();

// Kullanıcı Listele
exports.getList = (req, res) => {
    if (!req.session.user) return res.redirect('/login');

    const tenantDb = new sqlite3.Database(req.session.user.db_path);

    // Tablo yoksa oluştur
    UserInfo.createTable(tenantDb, (err) => {
        if (err) return console.error('Tablo oluşturulamadı: ' + err.message);

        UserInfo.getAll(tenantDb, (err, userB) => {
            if(err) return console.error('Listelemede Hata oluştu: ' + err.message);            
            res.render('createusers', { userB, session: req.session });
        });
    });
};

// Kullanıcı Ekleme
exports.postAltUserEkle = (req, res) => {
    if (!req.session.user) return res.redirect('/login');

    const tenantDb = new sqlite3.Database(req.session.user.db_path);

    const { name, address, mail, password, telephone, description, role } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 10);
    const parent_id = req.session.user.id;
    const imageurl = req.file ? "/uploads/" + req.file.filename : "/images/default.png";

    const newUserInfo = new UserInfo(
        null, parent_id, imageurl, name, address, mail, hashedPassword, telephone, null, null, description, role
    );

    newUserInfo.save(tenantDb, (err) => {
        if(err){
            console.error('Kullanıcı eklenemedi: ', err);
            return res.status(500).send('Kayıt eklenemedi: ' + err.message);
        }
        res.redirect('/createusers');
    });
};

// Kullanıcı Güncelleme
exports.postAltUserGuncel = (req, res) => {
    if (!req.session.user) return res.redirect('/login');

    const tenantDb = new sqlite3.Database(req.session.user.db_path);

    const { id } = req.params;
    const { name, address, mail, password, telephone, description, role } = req.body;
    const parent_id = req.session.user.id;

    // Şifre güncelleme kontrolü
    const hashedPassword = password ? bcrypt.hashSync(password, 10) : null;
    const imageurl = req.file ? "/uploads/" + req.file.filename : req.body.oldImage || "/images/default.png";

    let query = 'UPDATE user SET imageurl = ?, name = ?, address = ?, mail = ?, telephone = ?, description = ?, role = ?';
    const params = [imageurl, name, address, mail, telephone, description, role];

    if (hashedPassword) {
        query += ', password = ?';
        params.push(hashedPassword);
    }

    query += ' WHERE id = ? AND parent_id = ?';
    params.push(id, parent_id);

    tenantDb.run(query, params, function(err) {
        if(err) {
            console.error('Güncelleme sırasında hata oluştu: ' + err.message);
            return res.status(500).send('Güncelleme yapılamadı: ' + err.message);
        }
        res.redirect('/createusers');
    });
};

// Kullanıcı Silme
exports.AltUserSil = (req, res) => {
    if (!req.session.user) return res.redirect('/login');

    const tenantDb = new sqlite3.Database(req.session.user.db_path);
    const { id } = req.params;
    const parent_id = req.session.user.id;

    tenantDb.run('DELETE FROM user WHERE id = ? AND parent_id = ?', [id, parent_id], function(err) {
        if(err) return res.status(500).send('Kullanıcı silinemedi: ' + err.message);
        res.redirect('/createusers');
    });
};
