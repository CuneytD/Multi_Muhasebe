const multer = require("multer");
const path = require("path");
const fs = require('fs');


const uploadPath = path.join(__dirname, '../Public/uploads');

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, {recursive:  true });
  console.log('uploads Klasörü oluşturuldu.', uploadPath);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads/");   
  }, 


  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); 
  }
}); 


const upload = multer({ storage });

module.exports = upload;
