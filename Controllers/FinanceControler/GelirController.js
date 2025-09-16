const GelirModel = require("../../models/FinanceModel/GelirModel");
const db = require("../../data/database");

// Gelir Liste

// Gelir Liste (Yıl + Ay filtreli)
exports.GelirList = (req, res) => {
  // Query’den yıl ve ay al (boşsa bugünün değerini ata)
  const selectedYear = req.query.y || new Date().getFullYear();
  const selectedMonth = (req.query.m || new Date().getMonth() + 1)
    .toString()
    .padStart(2, "0");

  const sql = `
        SELECT * FROM gelir 
        WHERE strftime('%Y', gelir_tarih) = ? 
          AND strftime('%m', gelir_tarih) = ?
        ORDER BY gelir_tarih ASC
    `;

  db.all(
    sql,
    [String(selectedYear), String(selectedMonth).padStart(2, "0")],
    (err, gelirlist) => {
      if (err) {
        return res.status(500).send("Gelir listesi alınamadı: " + err.message);
      }

      // Toplam Gelir
      db.get(
        `
            SELECT SUM(gelir_tutar) as toplamGelir
            FROM gelir 
            WHERE strftime('%Y', gelir_tarih) = ? 
              AND strftime('%m', gelir_tarih) = ?
        `,
        [String(selectedYear), String(selectedMonth).padStart(2, "0")],
        (err, row) => {
          if (err) {
            return res
              .status(500)
              .send("Toplam gelir alınamadı: " + err.message);
          }

          res.render("gelir", {
            gelirlist,
            toplamGelir: row.toplamGelir || 0,
            selectedYear,
            selectedMonth,
          });
        }
      );
    }
  );
};

// Gelir Ekleme

exports.GelirEkle = (req, res) => {
  const { gelir_name, gelir_tutar, description, gelir_tarih, isActive } = 
    req.body;

  let isActiveValue  = isActive ? 1 : 0;

  const newGelir = new GelirModel(
    null,
    gelir_name,
    gelir_tutar,
    description,
    gelir_tarih,
    isActiveValue
  );
  newGelir.save(db, (err) => {
    if (err) {
      return res.status(500).send("Gelir eklenemedi: " + err.message);
    }

    res.redirect("/gelir");
  });
};

//silme

exports.GelirSil = (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM gelir WHERE id = ?", [id], function (err) {
    if (err) {
      return res.status(500).send("Gelir silinemedi: " + err.message);
    } else {
      res.redirect("/gelir");
    }
  });
};

//Guncelleme

exports.GelirGuncelle = (req, res) => {
  const { id } = req.params;
  const { gelir_name, gelir_tutar, description, gelir_tarih, isActive } =
    req.body;

  const isActiveValue = isActive ? 1 : 0;

  db.run(
    "UPDATE gelir SET gelir_name = ?, gelir_tutar = ?, description = ?, gelir_tarih = ?, isActive = ? WHERE id = ?",
    [gelir_name, gelir_tutar, description, gelir_tarih, isActiveValue, id],
    function (err) {
      if (err) {
        return res.status(500).send("Gelir güncellenemedi: " + err.message);
      }

      res.redirect("/gelir");
    }
  );
};
