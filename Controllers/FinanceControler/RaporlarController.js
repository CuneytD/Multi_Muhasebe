const sqlite3 = require("sqlite3").verbose();

exports.getRaporList = (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const tenantDb = new sqlite3.Database(req.session.user.db_path);

  const selectYear = req.query.y || new Date().getFullYear();
  const selectMonth = req.query.m || (new Date().getMonth() + 1); // Number olarak bırak

  const likeParam = `${selectYear}-${String(selectMonth).padStart(2, '0')}`; // "2025-09"

  const gelir_sql = `
    SELECT id, gelir_tarih as tarih, gelir_tutar as tutar, gelir_name as name
    FROM gelir
    WHERE gelir_tarih LIKE ? || '%'
    ORDER BY gelir_tarih ASC
  `;

  const gider_sql = `
    SELECT id, odeme_tarihi as tarih, gider_price as tutar, gider_name as gname
    FROM company_gider
    WHERE odeme_tarihi LIKE ? || '%'
    ORDER BY odeme_tarihi ASC
  `;

  const prev_sql = `
    SELECT
      IFNULL((SELECT SUM(gelir_tutar) FROM gelir WHERE gelir_tarih < ? || '-01'),0) as prevGelir,
      IFNULL((SELECT SUM(gider_price) FROM company_gider WHERE odeme_tarihi < ? || '-01'),0) as prevGider
  `;

  tenantDb.get(prev_sql, [likeParam, likeParam], (errPrev, prev) => {
    if (errPrev)
      return res.status(500).send("Önceki ay verileri alınamadı: " + errPrev.message);

    const openingCarry = (prev?.prevGelir || 0) - (prev?.prevGider || 0);

    tenantDb.all(gelir_sql, [likeParam], (errGelir, gelirler) => {
      if (errGelir)
        return res.status(500).send("Gelir listesi alınamadı: " + errGelir.message);

      tenantDb.all(gider_sql, [likeParam], (errGider, giderler) => {
        if (errGider)
          return res.status(500).send("Gider listesi alınamadı: " + errGider.message);

        const gelirToplam = gelirler.reduce((sum, g) => sum + (Number(g.tutar) || 0), 0);
        const giderToplam = giderler.reduce((sum, g) => sum + (Number(g.tutar) || 0), 0);
        const closingCarry = openingCarry + (gelirToplam - giderToplam);

        const aylar = [
          "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
          "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
        ];
        const monthLabel = aylar[Number(selectMonth) - 1];

        const reports = [{
          month: selectMonth,
          monthLabel,
          gelirler,
          giderler,
          totals: { gelirToplam, giderToplam, totalGelir: openingCarry + gelirToplam, totalGider: giderToplam },
          openingCarry,
          aylikKalan: closingCarry,
          closingCarry
        }];

        res.render("raporlar", {
          reports,
          selectedYear: selectYear,
          selectedMonth: Number(selectMonth),
          totals: reports[0].totals
        });
      });
    });
  });
};
