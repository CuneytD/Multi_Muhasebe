const bcrypt = require("bcrypt");
const UserInfo = require("../../models/AyarlarModel/UserInfo");
const db = require("../../data/database");

// Hardcoded Superadmin
const superAdmin = {
  mail: "super@admin.com",
  password: bcrypt.hashSync("123456", 10),
  role: "superadmin",
  name: "Super Admin",
  imageurl: "/default.png",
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
    };
    return res.redirect("/home");
  }

  // --- DB'den kullanıcıları çek ---
  UserInfo.getAll(db, (err, users) => {
    if (err) {
      console.error("DB Hatası:", err);
      return res.status(500).send("Sunucu hatası");
    }

    // Mail eşleşen kullanıcıyı bul
    const user = users.find((u) => u.mail === mail);
    if (!user) {
      return res.status(401).send("Geçersiz kullanıcı adı");
    }

    // Şifre kontrolü
    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(401).send("Geçersiz şifre");
    }

    // Giriş başarılı
    req.session.user = {
      id: user.id,
      name: user.name,
      mail: user.mail,
      role: user.role, // DB'den gelen role
      imageurl: user.imageurl || "/default.png",
    };

    return res.redirect("/home");
  });
};

// anasayfa grafik göstermesi ve GET Home

// anasayfa grafik göstermesi ve GET Home
exports.getHome = (req, res) => {
  // Haftalık giderler (son 7 gün)
  db.all(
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
      const weeklyLabelText = `${weekStart} - ${weekEnd}`; // Dinamik label

      // Haftalık verileri doldur
      const weeklyData = Array(7).fill(0);
      weeklyRows.forEach((r) => {
        let dayIndex = parseInt(r.day, 10); // 0 = Pazar, 6 = Cumartesi
        // Eğer 0 = Pazar ve biz haftayı Pazartesi başlatmak istersek
        dayIndex = dayIndex === 0 ? 6 : dayIndex - 1;
        weeklyData[dayIndex] = r.total;
      });

      // Aylık gelir
      db.all(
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
          db.all(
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
                "Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık",
              ];

              const monthlyIncome = Array(12).fill(0);
              const monthlyExpense = Array(12).fill(0);

              incomeRows.forEach((r) => {
                const monthIndex = parseInt(r.month, 10) - 1;
                monthlyIncome[monthIndex] = r.total_income;
              });

              expenseRows.forEach((r) => {
                const monthIndex = parseInt(r.month, 10) - 1;
                monthlyExpense[monthIndex] = r.total_expense;
              });

              res.render("home", {
                user: req.session.user,
                weeklyLabels: weeklyLabels || [],
                weeklyData: weeklyData || [],
                weeklyLabelText: weeklyLabelText, // Dinamik label
                monthlyLabels: monthNames || [],
                monthlyIncome: monthlyIncome || [],
                monthlyExpense: monthlyExpense || [],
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
