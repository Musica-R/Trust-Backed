import multer from "multer";
import fs from "fs";
import crypto from "crypto";

import { UPLOAD_DIR } from "../config/paths.js";

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// The server chooses the extension from the accepted MIME type.
const EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },

  filename: (req, file, cb) => {
    cb(null, `${crypto.randomUUID()}${EXTENSIONS[file.mimetype]}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (EXTENSIONS[file.mimetype]) {
    return cb(null, true);
  }

  return cb(new Error("Only JPG, PNG and WebP images are allowed"));
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 1 * 1024 * 1024, // 1 MB maximum for EACH image
    files: 20,                 // Maximum 20 images in one request
  },
});

export default upload;
