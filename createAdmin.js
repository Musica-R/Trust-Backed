import "dotenv/config";

import bcrypt from "bcryptjs";
import db from "./src/config/db.js";

async function createAdmin() {
  try {
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error(
        "ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env"
      );
    }

    if (password.length < 12) {
      throw new Error("Admin password must be at least 12 characters");
    }

    const [existing] = await db.execute(
      "SELECT id FROM admins WHERE email = ?",
      [email]
    );

    if (existing.length) {
      console.log("Admin already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await db.execute(
      `INSERT INTO admins (name, email, password)
       VALUES (?, ?, ?)`,
      [name, email, hashedPassword]
    );

    console.log("Admin created successfully");
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
}

createAdmin();