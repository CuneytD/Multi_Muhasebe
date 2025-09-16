const express = require('express');
const session = require('express-session');
const path = require('path');
require("dotenv").config();

// Routes Controller
const authRoutes = require('./Routes/AyarlarRoutes/authRoutes');
const UserInfoRoutes = require('./Routes/AyarlarRoutes/UserInfoRoutes');
const CreateUserRoutes = require('./Routes/AyarlarRoutes/CreateUserRoutes');
const RegisterRoutes = require('./Routes/AyarlarRoutes/RegisterRoutes');
const RaporlarRoutes = require('./Routes/FinanceRoutes/RaporlarRoutes');
const GelirRoutes = require('./Routes/FinanceRoutes/GelirRoutes');
const GiderRoutes = require('./Routes/FinanceRoutes/GiderRoutes');
const ContactRoutes = require('./Routes/FinanceRoutes/contactRoutes');
const weeklyRoutes = require('./Routes/FinanceRoutes/weeklyRoutes');
const monthlyRoutes = require('./Routes/FinanceRoutes/monthlyRoutes');

const app = express();

// Body parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Statik dosyalar
app.use(express.static('Public'));
app.use(express.static(path.join(__dirname, 'Public/adminlte/dist')));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Session
app.use(session({
    secret: process.env.SESSION_SECRET || 'gizliAnahtar*09',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60, // 1 saat
        secure: false,
        httpOnly: true,
        sameSite: 'lax'
    }
}));

// --- Global user middleware ---


// --- ROUTES ---


// Role kontrol ile protected routes
app.use('/register', RegisterRoutes);

// Bu middleware sayesinde tüm EJS template’lerinde 'user' değişkeni otomatik kullanılır
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});
// Login / Logout
app.use('/', authRoutes);
app.use('/userinfo', UserInfoRoutes);
app.use('/createusers', CreateUserRoutes);
app.use('/gelir', GelirRoutes);
app.use('/gider', GiderRoutes);
app.use('/raporlar', RaporlarRoutes);
app.use('/contact', ContactRoutes);
app.use('/weekly', weeklyRoutes );
app.use('/monthly', monthlyRoutes );

// Home sayfası (süper admin veya login kullanıcı)
app.get('/home', (req, res) => {
    if (req.session.user && req.session.user.id) {
        res.render('home'); // artık user tüm EJS’lerde otomatik var
    } else {
        res.redirect('/index');
    }
});

// 404
app.use((req, res) => {
    res.status(404).send('Sayfa Bulunamadı');
});

// Sunucu başlat
app.listen(3000, () => {
    console.log('Sunucu LocalHost:3000 adresinde çalışıyor');
});
