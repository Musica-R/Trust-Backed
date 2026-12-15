
import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./routes/authRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";
import { UPLOAD_DIR } from "./config/paths.js";

const app = express();

// Trust proxy only when configured for your hosting environment
if (process.env.TRUST_PROXY) {
  const trustProxy = Number(process.env.TRUST_PROXY);

  app.set(
    "trust proxy",
    Number.isInteger(trustProxy) ? trustProxy : process.env.TRUST_PROXY
  );
}

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:3000",
  "https://bhagavathicharitabletrust.mpeoplesnet.com",
  "https://olappamannabhaghavathycharitabletrust.com"
];

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without Origin and approved frontend URLs
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Parse JSON requests
app.use(express.json({ limit: "100kb" }));

// Public uploaded image files
app.use(
  "/uploads",
  express.static(UPLOAD_DIR, {
    maxAge: "7d",
    immutable: true,
    index: false,
  })
);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/gallery", galleryRoutes);

// Health check
app.get("/", (req, res) => {
  res.status(200).send("Temple Gallery Backend Running");
});

// Central error handler
app.use((error, req, res, next) => {
  console.error("Server error:", error.message);

  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "Each image must be 1 MB or smaller",
    });
  }

  if (error.code === "LIMIT_FILE_COUNT") {
    return res.status(400).json({
      success: false,
      message: "Maximum 20 images are allowed per upload",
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

  if (error.message === "Only JPG, PNG and WebP images are allowed") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "Something went wrong",
  });
});

export default app;
