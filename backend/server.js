require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const bcrypt = require("bcryptjs");

const Admin = require("./models/Admin");
const adminRoutes = require("./routes/adminRoutes");
const vehicleRoutes = require("./routes/vehicleRoutes");
const happyCustomerRoutes = require("./routes/happyCustomerRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// ==========================================
// ENVIRONMENT VALIDATION
// ==========================================

const requiredEnv = [
  "MONGO_URI",
  "SESSION_SECRET",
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
// ENVIRONMENT CONFIGURATION
// ==========================================

const isProduction = process.env.NODE_ENV === "production";

// Always safe behind Render/Railway/Nginx TLS proxies
app.set("trust proxy", 1);

// ==========================================
// CORS CONFIGURATION
// ==========================================

const defaultOrigins = [
  "https://www.eshwarimotors.com",
  "https://eshwarimotors.com",
  "https://teja-munikrishna-geddam.github.io",
  "http://localhost:5173",
  "http://localhost:3000"
];

// Support both FRONTEND_URL and FRONTEND so a typo in env won't lock you out
const rawFrontendEnv = [
  process.env.FRONTEND_URL || "",
  process.env.FRONTEND || ""
].join(",");

const environmentOrigins = rawFrontendEnv
  .split(",")
  .map((entry) => entry.trim().replace(/\/+$/, ""))
  .filter((entry) => entry && !entry.includes("#")); // strip any accidental hash URLs

const allowedOrigins = [...new Set([...defaultOrigins, ...environmentOrigins])];

console.log("=================================");
console.log("Allowed CORS origins:");
allowedOrigins.forEach((origin) => console.log(origin));
console.log("=================================");

const corsOptions = {
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.trim().replace(/\/+$/, "");

    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    console.error("CORS BLOCKED:", origin);
    return callback(new Error("CORS blocked for origin: " + origin));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

// ==========================================
// ADMIN IP ALLOWLIST MIDDLEWARE
// ==========================================

const allowedAdminIps = (process.env.ALLOWED_ADMIN_IPS || "")
  .split(",")
  .map((ip) => ip.trim().replace(/^::ffff:/, ""))
  .filter(Boolean);

// Set DISABLE_ADMIN_IP_CHECK=true temporarily if dynamic ISP IPs block login
const disableAdminIpCheck = process.env.DISABLE_ADMIN_IP_CHECK === "true";

function getClientIp(req) {
  const forwardedChain = String(req.headers["x-forwarded-for"] || "")
    .split(",")
    .map((ip) => ip.trim().replace(/^::ffff:/, ""))
    .filter(Boolean);

  const requestIp = String(req.ip || req.socket?.remoteAddress || "")
    .trim()
    .replace(/^::ffff:/, "");

  return { forwardedChain, requestIp };
}

function requireAllowedAdminIp(req, res, next) {
  if (disableAdminIpCheck || allowedAdminIps.length === 0) {
    return next();
  }

  const { forwardedChain, requestIp } = getClientIp(req);
  const candidateIps = [...forwardedChain, requestIp].filter(Boolean);
  const isAllowed = candidateIps.some((ip) => allowedAdminIps.includes(ip));

  if (!isAllowed) {
    console.warn("Admin IP blocked:", {
      path: req.originalUrl,
      candidateIps,
      allowedAdminIps
    });
    return res.status(403).json({
      success: false,
      message: "Admin access is restricted to authorized IP addresses."
    });
  }

  return next();
}

function requireAdminWriteIp(req, res, next) {
  if (
    req.method === "GET" &&
    req.path !== "/admin" &&
    !req.path.endsWith("/pdf")
  ) {
    return next();
  }

  return requireAllowedAdminIp(req, res, next);
}

function requireHappyCustomerWriteIp(req, res, next) {
  if (req.method === "GET") {
    return next();
  }

  return requireAllowedAdminIp(req, res, next);
}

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
    proxy: true,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      collectionName: "sessions"
    }),
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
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
    message: "Eshwari Motors API is running",
    database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected"
  });
});

// ==========================================
// API ROUTES
// ==========================================

app.use("/api/admin", requireAllowedAdminIp, adminRoutes);
app.use("/api/vehicles", requireAdminWriteIp, vehicleRoutes);
app.use("/api/happy-customers", requireHappyCustomerWriteIp, happyCustomerRoutes);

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

    const existingAdmin = await Admin.findOne({
      mobile: process.env.ADMIN_MOBILE
    });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
      await Admin.create({
        mobile: process.env.ADMIN_MOBILE,
        password: hashedPassword
      });
      console.log("Initial admin created successfully");
    } else {
      console.log("Admin account already exists");
    }

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Eshwari Motors server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();