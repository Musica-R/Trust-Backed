import db from "../config/db.js";
import fs from "fs/promises";
import path from "path";

import { UPLOAD_DIR } from "../config/paths.js";

// Public: Get all gallery images
export const getGallery = async (req, res) => {
  try {
    const [images] = await db.execute(
      `SELECT id, image_name, image_path, created_at
       FROM gallery_images
       ORDER BY created_at DESC, id DESC`
    );

    // imageUrl is RELATIVE (/uploads/xxx.jpg). The React app adds its own API URL.
    // (Building http://host here breaks on HTTPS hosting / behind a proxy.)
    const result = images.map((image) => ({
      ...image,
      imageUrl: `/uploads/${encodeURIComponent(image.image_path)}`,
    }));

    return res.status(200).json({
      success: true,
      count: result.length,
      images: result,
    });
  } catch (error) {
    console.error("Get gallery error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch gallery images",
    });
  }
};

// Admin: Upload multiple images
export const uploadImages = async (req, res) => {
  const files = req.files || [];

  if (!files.length) {
    return res.status(400).json({
      success: false,
      message: "Please select at least one image",
    });
  }

  let connection;

  try {
    connection = await db.getConnection();

    await connection.beginTransaction();

    for (const file of files) {
      await connection.execute(
        `INSERT INTO gallery_images
         (image_name, image_path)
         VALUES (?, ?)`,
        [file.originalname.slice(0, 255), file.filename]
      );
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: `${files.length} image(s) uploaded successfully`,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    // Remove files if database insertion fails
    await Promise.all(
      files.map((file) => fs.unlink(file.path).catch(() => {}))
    );

    console.error("Upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Image upload failed",
    });
  } finally {
    connection?.release();
  }
};

// Admin: Delete an image
export const deleteImage = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID",
      });
    }

    const [rows] = await db.execute(
      `SELECT id, image_path
       FROM gallery_images
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Image not found",
      });
    }

    const image = rows[0];

    await db.execute("DELETE FROM gallery_images WHERE id = ?", [id]);

    const imagePath = path.join(UPLOAD_DIR, path.basename(image.image_path));

    try {
      await fs.unlink(imagePath);
    } catch (fileError) {
      if (fileError.code !== "ENOENT") {
        console.error("Could not delete image file:", fileError);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (error) {
    console.error("Delete image error:", error);

    return res.status(500).json({
      success: false,
      message: "Image deletion failed",
    });
  }
};