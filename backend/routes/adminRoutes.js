const express = require("express");
const bcrypt = require("bcryptjs");

const Admin = require("../models/Admin");
const auth = require("../middleware/auth");

const router = express.Router();

// ADMIN LOGIN
router.post("/login", async (req, res) => {
  try {
    const mobile = String(req.body.mobile || "").trim();
    const password = req.body.password;

    if (!mobile || !password) {
      return res.status(400).json({
        message: "Mobile number and password are required"
      });
    }

    const admin = await Admin.findOne({ mobile });

    if (!admin) {
      return res.status(401).json({
        message: "Admin account not found. Check your mobile number."
      });
    }

    const validPassword = await bcrypt.compare(
      password,
      admin.password
    );

    if (!validPassword) {
      return res.status(401).json({
        message: "Incorrect admin password"
      });
    }

    req.session.adminId = admin._id.toString();

    return res.json({
      success: true,
      message: "Login successful"
    });

  } catch (error) {
    console.error("Admin Login Error:", error);

    res.status(500).json({
      message: "Login failed due to a server error"
    });
  }
});


// CHECK LOGIN
router.get("/me", auth, (req, res) => {
  res.json({
    loggedIn: true
  });
});


// CHANGE PASSWORD
router.put("/change-password", auth, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        message: "Both passwords are required"
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must contain at least 8 characters"
      });
    }

    const admin = await Admin.findById(req.session.adminId);

    if (!admin) {
      return res.status(404).json({
        message: "Admin account not found"
      });
    }

    const validPassword = await bcrypt.compare(
      oldPassword,
      admin.password
    );

    if (!validPassword) {
      return res.status(400).json({
        message: "Current password is incorrect"
      });
    }

    admin.password = await bcrypt.hash(newPassword, 12);

    await admin.save();

    res.json({
      success: true,
      message: "Password changed successfully"
    });

  } catch (error) {
    console.error("Change Password Error:", error);

    res.status(500).json({
      message: "Unable to change password"
    });
  }
});


// ADMIN LOGOUT
router.post("/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        message: "Logout failed"
      });
    }

    res.clearCookie("connect.sid");

    res.json({
      success: true,
      message: "Logged out successfully"
    });
  });
});

module.exports = router;