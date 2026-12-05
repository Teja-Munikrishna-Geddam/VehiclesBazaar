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

const app = express();

const PORT = process.env.PORT || 5000;

// TRUST PROXY (Required for Render deployment)
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// CHECK ENVIRONMENT VARIABLES
const requiredEnv = [
  "MONGO_URI",
  "SESSION_SECRET",
  "FRONTEND_URL",
  "ADMIN_MOBILE",
  "ADMIN_PASSWORD"
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(`Missing environment variable: ${key}`);
    process.exit(1);
  }
}

// MIDDLEWARE
app.use(express.json());

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
  })
);

// SESSION CONFIGURATION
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

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("VehiclesBazaar API is running");
});

// START SERVER AFTER DATABASE CONNECTION
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully");

    // CREATE INITIAL ADMIN IF NOT EXISTS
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

    // API ROUTES
    app.use("/api/admin", adminRoutes);
    app.use("/api/vehicles", vehicleRoutes);

    // START LISTENING
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();