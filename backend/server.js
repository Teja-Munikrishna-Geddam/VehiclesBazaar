require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const bcrypt = require("bcryptjs");

const Admin = require("./models/Admin");

const adminRoutes = require("./routes/adminRoutes");
const vehicleRoutes = require("./routes/vehicleRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

// ==========================================
// ENVIRONMENT VALIDATION
// ==========================================

const requiredEnv = [
  "MONGO_URI",
  "SESSION_SECRET",
  "FRONTEND_URL",
  "ADMIN_MOBILE",
  "ADMIN_PASSWORD",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET"
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(`Missing environment variable: ${key}`);
    process.exit(1);
  }
}

// ==========================================
// RENDER CONFIGURATION
// ==========================================

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// ==========================================
// CORS CONFIGURATION
// ==========================================

// Supports multiple frontend origins separated by commas.
const allowedOrigins = process.env.FRONTEND_URL
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""));

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests without an Origin header, such as health checks.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error(`CORS blocked for origin: ${origin}`)
      );
    },
    credentials: true
  })
);

// ==========================================
// BODY PARSING
// ==========================================

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// ==========================================
// SESSION CONFIGURATION
// ==========================================

app.use(
  session({
    name: "connect.sid",

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      collectionName: "sessions"
    }),

    cookie: {
      httpOnly: true,

      secure: process.env.NODE_ENV === "production",

      sameSite:
        process.env.NODE_ENV === "production" ? "none" : "lax",

      maxAge: 24 * 60 * 60 * 1000
    }
  })
);

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "VehiclesBazaar API is running",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected"
  });
});

// ==========================================
// API ROUTES
// ==========================================

app.use("/api/admin", adminRoutes);

app.use("/api/vehicles", vehicleRoutes);

// ==========================================
// ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);

  if (err.message && err.message.startsWith("CORS blocked")) {
    return res.status(403).json({
      success: false,
      message: "Origin not allowed by CORS"
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

// ==========================================
// START SERVER
// ==========================================

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully");

    // ======================================
    // CREATE INITIAL ADMIN IF NOT EXISTS
    // ======================================

    const existingAdmin = await Admin.findOne({
      mobile: process.env.ADMIN_MOBILE
    });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(
        process.env.ADMIN_PASSWORD,
        12
      );

      await Admin.create({
        mobile: process.env.ADMIN_MOBILE,
        password: hashedPassword
      });

      console.log("Initial admin created successfully");
    } else {
      console.log("Admin account already exists");
    }

    // ======================================
    // START EXPRESS SERVER
    // ======================================

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`VehiclesBazaar server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error);

    process.exit(1);
  }
}

startServer();