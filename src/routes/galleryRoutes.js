import express from "express";

import {
  getGallery,
  uploadImages,
  deleteImage,
} from "../controllers/galleryController.js";

import verifyAdmin from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Public gallery
router.get("/", getGallery);

// Admin-only upload
router.post(
  "/upload",
  verifyAdmin,
  upload.array("images", 20),
  uploadImages
);

// Admin-only delete
router.delete(
  "/:id",
  verifyAdmin,
  deleteImage
);

export default router;