// controllers/ContactController.js
const nodemailer = require("nodemailer");

exports.getContact = (req, res) => {
  const { success, error } = req.query;
  res.render("contact", {
    success: success ? true : false,
    error: error ? true : false,
  });
};

// İletişim formu POST
exports.postContact = async (req, res) => {
  try {
    const { message, name, subject, email } = req.body;

    // Gmail ayarları
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
      user: process.env.EMAIL_USER, // .env'den al
      pass: process.env.EMAIL_PASS, // .env'den al
      },
    });
    
    // Mail ayarları
    const mailOptions = {
      from: "process.env.EMAIL_USER,", // hep bu adres olacak
      to: "cudemirturk@gmail.com", // hep sana gelecek
      subject: subject,      
      text: `Gönderen: ${name} (${email})\n\nMesaj:\n${message}`,
    };

    // Mail gönder
    const info = await transporter.sendMail(mailOptions);

    console.log("Mail gönderildi: " + info.response);
    res.redirect("/contact?success=1"); // contact sayfasına başarılı bilgisi döndür
  } catch (error) {
    console.error("Mail gönderilemedi:", error);
    res.redirect("/contact?error=1"); // contact sayfasına hata bilgisi döndür
  }
};
