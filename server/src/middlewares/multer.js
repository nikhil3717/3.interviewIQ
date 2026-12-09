import fs from "fs";
import multer from "multer";

const uploadDir = "public";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const filename = Date.now() + "-" + file.originalname;
    cb(null, filename);
  }
})

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }
})