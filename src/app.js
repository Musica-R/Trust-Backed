import "dotenv/config";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import authRoutes from "./routes/authRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";
import { UPLOAD_DIR } from "./config/paths.js";

const app = express();

// Needed when hosted behind Nginx / cPanel / Render etc. so that the login
// rate-limiter sees the real visitor IP and secure cookies work.
if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
}

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

// Allow the React frontend.
// CLIENT_URL can hold several origins separated by commas, e.g.
// CLIENT_URL=http://localhost:3000,https://www.yourtrustsite.org
const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // allow tools without an Origin header (health checks, curl) and listed sites
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Parse incoming JSON
app.use(express.json({ limit: "100kb" }));

// Parse cookies
app.use(cookieParser());

// Serve uploaded images
app.use(
  "/uploads",
  express.static(UPLOAD_DIR, {
    maxAge: "7d",
    immutable: true, // file names are random UUIDs and never change
    index: false,
  })
);

// Authentication APIs
app.use("/api/auth", authRoutes);

// Gallery APIs
app.use("/api/gallery", galleryRoutes);

// Health check
app.get("/", (req, res) => {
  res.status(200).send("Temple Gallery Backend Running");
});

// Handle Multer and other errors
app.use((error, req, res, next) => {
  console.error("Server error:", error.message);

  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "Each image must be 5 MB or smaller",
    });
  }

  if (error.code === "LIMIT_FILE_COUNT") {
    return res.status(400).json({
      success: false,
      message: "Maximum 20 images allowed",
    });
  }

  if (error.code === "LIMIT_UNEXPECTED_FILE") {
    return res.status(400).json({
      success: false,
      message: "Unexpected upload field or too many files",
    });
  }

  if (error.message === "Not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "This website is not allowed to use the API",
    });
  }

  return res.status(400).json({
    success: false,
    message: error.message || "Something went wrong",
  });
});

export default app;