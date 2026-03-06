import multer from "multer";

const upload = multer({   //nesne oluşturduk, yaptığımız tanıma göre dosya yükleyelim diye
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Sadece resim dosyaları yüklenebilir!"), false);
    }
  },
});

export default upload;
