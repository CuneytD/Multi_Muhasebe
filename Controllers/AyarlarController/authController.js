// controllers/ayarlar/authController.js

const bcrypt = require("bcrypt");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const UserInfo = require("../../models/AyarlarModel/UserInfo");
const masterDb = require("../../data/MasterDB"); // main.db

// Hardcoded Superadmin
const superAdmin = {
  mail: "super@admin.com",
  password: bcrypt.hashSync("123456", 10),
  role: "superadmin",
  name: "Super Admin",
  imageurl: "/default.png",
  db_path: null
};

// Giriş Sayfası (GET)
exports.getLogin = (req, res) => {
  res.render("index"); // index.ejs
};

// Login İşlemi (POST)
exports.postLogin = (req, res) => {
  const { mail, password } = req.body;

  // --- SuperAdmin kontrolü ---
  if (
    mail === superAdmin.mail &&
    bcrypt.compareSync(password, superAdmin.password)
  ) {
    req.session.user = {
      id: 0,
      name: superAdmin.name,
      mail: superAdmin.mail,
      role: superAdmin.role,
      imageurl: superAdmin.imageurl || "/default.png",
      db_path: null
    };
    return res.redirect("/home");
  }

  // --- Master DB'den tenant DB yolunu al ---
  masterDb.get(
    "SELECT db_path FROM kiraci WHERE email = ?",
    [mail],
    (err, row) => {
      if (err) {
        console.error("Master DB hatası:", err);
        return res.status(500).send("Sunucu hatası");
      }

      if (!row) {
        return res.status(401).send("Kullanıcı bulunamadı");
      }

      const tenantDbPath = row.db_path;

      // Tenant DB'ye bağlan
      const tenantDb = new sqlite3.Database(
        tenantDbPath,
        sqlite3.OPEN_READWRITE,
        (err) => {
          if (err) {
            console.error("Tenant DB bağlanma hatası:", err);
            return res.status(500).send("Tenant DB bağlanamadı");
          }

          // Kullanıcıyı tenant DB’den çek
          UserInfo.getAll(tenantDb, (err, users) => {
            if (err) {
              console.error("Tenant DB kullanıcı hatası:", err);
              return res.status(500).send("Tenant DB hatası");
            }

            const user = users.find(u => u.mail === mail);
            if (!user) return res.status(401).send("Geçersiz kullanıcı");

            if (!bcrypt.compareSync(password, user.password))
              return res.status(401).send("Geçersiz şifre");

            // Login başarılı → session
            req.session.user = {
              id: user.id,
              name: user.name,
              mail: user.mail,
              role: user.role,
              imageurl: user.imageurl || "/default.png",
              db_path: tenantDbPath // bundan sonra tüm işlemler bu DB üzerinden
            };

            return res.redirect("/home");
          });
        }
      );
    }
  );
};

// GET Home (grafikler vs.) → tenant DB üzerinden çalışır
exports.getHome = (req, res) => {
  if (!req.session.user) return res.redirect("/");

  // Superadmin sabit db yoksa işlemleri master DB ile yapabilirsin
  const dbPath = req.session.user.db_path;
  const tenantDb = dbPath
    ? new sqlite3.Database(dbPath)
    : masterDb; // Superadmin için fallback

  // Haftalık giderler (son 7 gün)
  tenantDb.all(
    `SELECT strftime("%w", odeme_tarihi) AS day, SUM(gider_price) AS total
     FROM company_gider
     WHERE odeme_tarihi >= date("now", "-6 days")
     GROUP BY day`,
    [],
    (err, weeklyRows) => {
      if (err) {
        console.error("Haftalık sorgu hatası:", err);
        return res.status(500).send("Haftalık veriler alınamadı");
      }

      // Haftalık tarihleri dinamik oluştur
      const getWeeklyDates = () => {
        const dates = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const day = d.getDate().toString().padStart(2, "0");
          const month = (d.getMonth() + 1).toString().padStart(2, "0");
          dates.push(`${day}.${month}`);
        }
        return dates;
      };

      const weeklyLabels = getWeeklyDates();
      const weekStart = weeklyLabels[0];
      const weekEnd = weeklyLabels[weeklyLabels.length - 1];
      const weeklyLabelText = `${weekStart} - ${weekEnd}`;

      const weeklyData = Array(7).fill(0);
      weeklyRows.forEach(r => {
        let dayIndex = parseInt(r.day, 10);
        dayIndex = dayIndex === 0 ? 6 : dayIndex - 1;
        weeklyData[dayIndex] = r.total;
      });

      // Aylık gelir
      tenantDb.all(
        `SELECT strftime("%m", gelir_tarih) AS month, SUM(gelir_tutar) AS total_income
         FROM gelir
         WHERE gelir_tarih >= date("now", "start of year")
         GROUP BY month
         ORDER BY month`,
        [],
        (err, incomeRows) => {
          if (err) {
            console.error("Aylık gelir sorgu hatası:", err);
            return res.status(500).send("Aylık gelir verileri alınamadı");
          }

          // Aylık gider
          tenantDb.all(
            `SELECT strftime("%m", odeme_tarihi) AS month, SUM(gider_price) AS total_expense
             FROM company_gider
             WHERE odeme_tarihi >= date("now", "start of year")
             GROUP BY month
             ORDER BY month`,
            [],
            (err, expenseRows) => {
              if (err) {
                console.error("Aylık gider sorgu hatası:", err);
                return res.status(500).send("Aylık gider verileri alınamadı");
              }

              const monthNames = [
                "Ocak","Şubat","Mart","Nisan","Mayıs","Haziran",
                "Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"
              ];

              const monthlyIncome = Array(12).fill(0);
              const monthlyExpense = Array(12).fill(0);

              incomeRows.forEach(r => {
                const monthIndex = parseInt(r.month, 10) - 1;
                monthlyIncome[monthIndex] = r.total_income;
              });

              expenseRows.forEach(r => {
                const monthIndex = parseInt(r.month, 10) - 1;
                monthlyExpense[monthIndex] = r.total_expense;
              });

              res.render("home", {
                user: req.session.user,
                weeklyLabels,
                weeklyData,
                weeklyLabelText,
                monthlyLabels: monthNames,
                monthlyIncome,
                monthlyExpense
              });
            }
          );
        }
      );
    }
  );
};

// Logout
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
};
