const GelirModel = require("../../models/FinanceModel/GelirModel");
const sqlite3 = require("sqlite3").verbose();

// Gelir Liste (Yıl + Ay filtreli)
exports.GelirList = (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const tenantDb = new sqlite3.Database(req.session.user.db_path);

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

  tenantDb.all(sql, [String(selectedYear), selectedMonth], (err, gelirlist) => {
    if (err) {
      return res.status(500).send("Gelir listesi alınamadı: " + err.message);
    }

    // Toplam Gelir
    tenantDb.get(
      `
      SELECT SUM(gelir_tutar) as toplamGelir
      FROM gelir 
      WHERE strftime('%Y', gelir_tarih) = ? 
        AND strftime('%m', gelir_tarih) = ?
      `,
      [String(selectedYear), selectedMonth],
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
  });
};

// Gelir Ekleme
exports.GelirEkle = (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const tenantDb = new sqlite3.Database(req.session.user.db_path);

  const { gelir_name, gelir_tutar, description, gelir_tarih, isActive } =
    req.body;

  const isActiveValue = isActive ? 1 : 0;

  const newGelir = new GelirModel(
    null,
    gelir_name,
    gelir_tutar,
    description,
    gelir_tarih,
    isActiveValue
  );

  newGelir.save(tenantDb, (err) => {
    if (err) return res.status(500).send("Gelir eklenemedi: " + err.message);
    res.redirect("/gelir");
  });
};

// Silme
exports.GelirSil = (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const tenantDb = new sqlite3.Database(req.session.user.db_path);
  const { id } = req.params;

  tenantDb.run("DELETE FROM gelir WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).send("Gelir silinemedi: " + err.message);
    res.redirect("/gelir");
  });
};

// Güncelleme
exports.GelirGuncelle = (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const tenantDb = new sqlite3.Database(req.session.user.db_path);
  const { id } = req.params;
  const { gelir_name, gelir_tutar, description, gelir_tarih, isActive } =
    req.body;

  const isActiveValue = isActive ? 1 : 0;

  tenantDb.run(
    "UPDATE gelir SET gelir_name = ?, gelir_tutar = ?, description = ?, gelir_tarih = ?, isActive = ? WHERE id = ?",
    [gelir_name, gelir_tutar, description, gelir_tarih, isActiveValue, id],
    function (err) {
      if (err)
        return res.status(500).send("Gelir güncellenemedi: " + err.message);
      res.redirect("/gelir");
    }
  );
};
