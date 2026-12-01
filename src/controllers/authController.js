import db from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured");
      return res.status(500).json({
        success: false,
        message: "Authentication is not configured",
      });
    }

    const [rows] = await db.execute(
      `SELECT id, name, email, password
       FROM admins
       WHERE email = ?
       LIMIT 1`,
      [email.trim().toLowerCase()]
    );

    if (!rows.length) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const admin = rows[0];
    const isPasswordValid = await bcrypt.compare(password, admin.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { id: admin.id },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    // Bearer authentication: return the JWT in JSON.
    // No Set-Cookie header is created.
    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      expiresIn: 7200,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

export const me = (req, res) => {
  return res.status(200).json({
    success: true,
    admin: req.admin,
  });
};

// JWT logout is handled on the frontend by removing the stored token.
// This endpoint does not revoke a copied JWT; it remains valid until expiry.
export const logout = (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Logout successful. Remove the token on the frontend.",
  });
};
