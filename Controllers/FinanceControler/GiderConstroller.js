const GiderModel = require("../../models/FinanceModel/GiderModel");
const sqlite3 = require("sqlite3").verbose();

// Gider Liste
exports.GiderList = (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const tenantDb = new sqlite3.Database(req.session.user.db_path);

  const selectYear = req.query.y || new Date().getFullYear();
  const selectMonth = (req.query.m || new Date().getMonth() + 1)
    .toString()
    .padStart(2, "0");
  const selectDate = (req.query.d || new Date().getDate())
    .toString()
    .padStart(2, "0");

  const sql =
    "SELECT * FROM company_gider WHERE strftime('%Y', odeme_tarihi) = ? AND strftime('%m', odeme_tarihi) = ? AND strftime('%d', odeme_tarihi) = ? ORDER BY odeme_tarihi ASC";

  tenantDb.all(sql, [String(selectYear), selectMonth, selectDate], (err, giderlist) => {
    if (err) return res.status(500).send("Gider Listesi Alınamadı:" + err.message);

    // Gider toplam
    tenantDb.get(
      'SELECT SUM(gider_price) as toplamGider FROM company_gider WHERE strftime("%Y", odeme_tarihi) = ? AND strftime("%m", odeme_tarihi) = ? AND strftime("%d", odeme_tarihi) = ?',
      [String(selectYear), selectMonth, selectDate],
      (err, row) => {
        if (err) return res.status(500).send("Toplam Gider Alınamadı:" + err.message);

        // Gider KDV toplam
        tenantDb.get(
          'SELECT SUM(gider_kdv) as toplamkdvGider FROM company_gider WHERE strftime("%Y", odeme_tarihi) = ? AND strftime("%m", odeme_tarihi) = ? AND strftime("%d", odeme_tarihi) = ?',
          [String(selectYear), selectMonth, selectDate],
          (err, row1) => {
            if (err) return res.status(500).send("Toplam KDV Alınamadı:" + err.message);

            // Gider Net Toplam
            tenantDb.get(
              'SELECT SUM(gider_net_price) as nettoplamGider FROM company_gider WHERE strftime("%Y", odeme_tarihi) = ? AND strftime("%m", odeme_tarihi) = ? AND strftime("%d", odeme_tarihi) = ?',
              [String(selectYear), selectMonth, selectDate],
              (err, row2) => {
                if (err) return res.status(500).send("Net Toplam Alınamadı:" + err.message);

                res.render("gider", {
                  toplamGider: row.toplamGider || 0,
                  selectedYear: selectYear,
                  selectedMonth: selectMonth,
                  selectDate: selectDate,
                  toplamkdvGider: row1.toplamkdvGider || 0,
                  nettoplamGider: row2.nettoplamGider || 0,
                  giderlist: giderlist,
                });
              }
            );
          }
        );
      }
    );
  });
};

// Gider Ekleme
exports.GiderEkle = (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const tenantDb = new sqlite3.Database(req.session.user.db_path);

  const {
    gider_name,
    gider_price,
    gider_kdv,
    gider_net_price,
    gider_tip,
    gider_faturano,
    odeme_tarihi,
    description,
  } = req.body;

  const isActiveValue = req.body.isActive ? 1 : 0;

  const newGider = new GiderModel(
    null,
    gider_name,
    gider_price,
    gider_kdv,
    gider_net_price,
    gider_tip,
    gider_faturano,
    odeme_tarihi,
    description,
    isActiveValue
  );

  newGider.save(tenantDb, (err) => {
    if (err) return res.status(500).send("Gider eklenemedi: " + err.message);
    res.redirect("/gider");
  });
};

// Silme
exports.GiderSil = (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const tenantDb = new sqlite3.Database(req.session.user.db_path);
  const { id } = req.params;

  tenantDb.run("DELETE FROM company_gider WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).send("Gider silinemedi: " + err.message);
    res.redirect("/gider");
  });
};

// Güncelleme
exports.GiderGuncelle = (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const tenantDb = new sqlite3.Database(req.session.user.db_path);
  const { id } = req.params;
  const {
    gider_name,
    gider_price,
    gider_kdv,
    gider_net_price,
    gider_tip,
    gider_faturano,
    odeme_tarihi,
    description,
    isActive,
  } = req.body;

  const isActiveValue = isActive ? 1 : 0;

  tenantDb.run(
    "UPDATE company_gider SET gider_name = ?, gider_price = ?, gider_kdv = ?, gider_net_price = ?, gider_tip = ?, gider_faturano = ?, odeme_tarihi = ?, description = ?, isActive = ? WHERE id = ?",
    [
      gider_name,
      gider_price,
      gider_kdv,
      gider_net_price,
      gider_tip,
      gider_faturano,
      odeme_tarihi,
      description,
      isActiveValue,
      id,
    ],
    function (err) {
      if (err) return res.status(500).send("Gider güncellenemedi: " + err.message);
      res.redirect("/gider");
    }
  );
};
