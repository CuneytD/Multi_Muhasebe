const db = require("../../data/database");

// Haftalık Harcama
exports.getWeeklyExpenses = (req, res) => {
  db.all(
    `SELECT strftime('%w', odeme_tarihi) as day, SUM(gider_price) as total
          FROM company_gider
          WHERE odeme_tarihi >= date('now','-6 days')
          GROUP BY day`,
    [],
    (err, rows) => {
      if (err) {
        console.error(err);
        return res.status(500).send("company_gider Error" + err.message);
      }

      const labels = ["Paz", "Pts", "Salı", "Çar", "Per", "Cum", "Cts"];
      const data = Array(7).fill(0);
      rows.forEach((r) => {
        data[r.day] = r.total;
      });

      db.all(
        'SELECT strftime("%w", gelir_tarih) as gelirday, SUM(gelir_tutar) as gelirtotal FROM gelir                                                                  WHERE gelir_tarih >= date("now", "-6 days")                                                                      GROUP BY gelirday',
        [],
        (err, rows1) => {
          if (err) {
            console.error(err);
            return res.status(500).send("gelir Error" + err.message);
          }

          const gelirdata = Array(7).fill(0);
          rows1.forEach((r) => {
            gelirdata[r.gelirday] = r.gelirtotal;
          });

          res.render("weekly", {
            labels: labels || [],
            data: data || [],
            gelirdata: gelirdata || [],
          });
        }
      );
    }
  );
};

// gelir gider grafik
exports.getMonthlyReport = (req, res) => {
  // GELİR
  db.all(
    `
    SELECT strftime('%m', gelir_tarih) as month, SUM(gelir_tutar) as total
    FROM gelir
    WHERE gelir_tarih >= date('now','start of year')
    GROUP BY month
  `,
    [],
    (err, gelirRows) => {
      if (err) return res.status(500).send("Gelir DB Error: " + err.message);

      // GİDER
      db.all(
        `
      SELECT strftime('%m', odeme_tarihi) as month, SUM(gider_price) as total
      FROM company_gider
      WHERE odeme_tarihi >= date('now','start of year')
      GROUP BY month
    `,
        [],
        (err2, giderRows) => {
          if (err2)
            return res.status(500).send("Gider DB Error: " + err2.message);

          // Ay listesi (01–12)
          const months = [
            "Ocak",
            "Şubat",
            "Mart",
            "Nisan",
            "Mayıs",
            "Haziran",
            "Temmuz",
            "Ağustos",
            "Eylül",
            "Ekim",
            "Kasım",
            "Aralık",
          ];

          // Gelir & gideri 0 ile doldur
          const incomes = Array(12).fill(0);
          const expenses = Array(12).fill(0);

          gelirRows.forEach((r) => {
            incomes[parseInt(r.month) - 1] = r.total;
          });
          giderRows.forEach((r) => {
            expenses[parseInt(r.month) - 1] = r.total;
          });

          res.render("monthly", {
            months: months || [],
            incomes: incomes || [],
            expenses: expenses || [],
          });
        }
      );
    }
  );
};
