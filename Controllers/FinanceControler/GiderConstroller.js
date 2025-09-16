const GiderModel = require("../../models/FinanceModel/GiderModel");
const db = require("../../data/database");

exports.GiderList = (req, res) => {
  const selectYear = req.query.y || new Date().getFullYear();
  const selectMonth = (req.query.m || new Date().getMonth() + 1).toString().padStart(2, "0");
  const selectDate = (req.query.d || new Date().getDate()).toString().padStart(2, "0");
 

  const sql =
    "SELECT * FROM company_gider WHERE strftime('%Y', odeme_tarihi) = ? AND strftime('%m', odeme_tarihi) = ? AND strftime('%d', odeme_tarihi) = ? ORDER BY odeme_tarihi ASC";

 

    // Gider Listesi
    db.all(
      sql,
      [String(selectYear), String(selectMonth).padStart(2, "0"), String(selectDate).padStart(2, "0")],
      (err, giderlist) => {
        if (err) {
          return res.status(500).send("Gider Listesi Alınamadı:" + err.message);
        }
        // gider toplam
        db.get(
          'SELECT SUM(gider_price) as toplamGider FROM company_gider WHERE strftime("%Y", odeme_tarihi) = ? AND strftime("%m", odeme_tarihi) = ? AND strftime("%d", odeme_tarihi) = ?',
          [String(selectYear), String(selectMonth).padStart(2, "0"), String(selectDate).padStart(2, "0")],
          (err, row) => {
            if (err) {
              return res
                .status(500)
                .send("Toplam Gelir Alınamadı:" + err.message);
            }
            // Gider KDV Gider
            db.get(
              'SELECT SUM(gider_kdv) as toplamkdvGider FROM company_gider WHERE strftime("%Y", odeme_tarihi) = ? AND strftime("%m", odeme_tarihi) = ? AND strftime("%d", odeme_tarihi) = ?',
              [String(selectYear), String(selectMonth).padStart(2, "0"), String(selectDate).padStart(2, "0")],
              (err, row1) => {
                if (err) {
                  return res
                    .status(500)
                    .send("Toplam Gelir Alınamadı:" + err.message);
                }
                // Gider Net Toplam
                db.get(
                  'SELECT SUM(gider_net_price) as nettoplamGider FROM company_gider WHERE strftime("%Y", odeme_tarihi) = ? AND strftime("%m", odeme_tarihi) = ? AND strftime("%d", odeme_tarihi) = ?',
                  [String(selectYear), String(selectMonth).padStart(2, "0"), String(selectDate).padStart(2, "0")],
                  (err, row2) => {
                    if (err) {
                      return res
                        .status(500)
                        .send("Toplam Gelir Alınamadı:" + err.message);
                    }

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
      }
    );  
};



// Gider Ekleme
exports.GiderEkle = (req, res) => {
    
  let {
    gider_name,
    gider_price,
    gider_kdv,
    gider_net_price,
    gider_tip,
    gider_faturano,
    odeme_tarihi,
    description
  } = req.body;

  let isActiveValue = req.body.isActive ? 1 : 0;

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

  newGider.save(db, (err) => {
    if (err) {
      console.error("DB Hatası:", err.message);
      return res.status(500).send("Gider eklenemedi: " + err.message);
    }    
    res.redirect("/gider");
  });
};




//silme

exports.GiderSil = (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM company_gider WHERE id = ?", [id], function (err) {
    if (err) {
      return res.status(500).send("Gider silinemedi: " + err.message);
    }

    res.redirect("/gider");
  });
};

// Güncelle

exports.GiderGuncelle = (req, res) => {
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
  

  db.run(
    "UPDATE company_gider SET gider_name = ?, gider_price = ?, gider_kdv = ?, gider_net_price = ? ,  gider_tip = ?, gider_faturano = ?, odeme_tarihi = ?, description = ?, isActive = ? WHERE id = ?",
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
      if (err) {
        return res.status(500).send("Gider güncellenemedi: " + err.message);
      }

      res.redirect("/gider");
    }
  );
};
