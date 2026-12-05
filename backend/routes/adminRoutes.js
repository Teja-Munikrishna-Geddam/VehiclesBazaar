const express = require("express");
const bcrypt = require("bcryptjs");

const Admin = require("../models/Admin");
const auth = require("../middleware/auth");

const router = express.Router();


// ADMIN LOGIN

router.post("/login", async (req, res) => {

  try {

    const { mobile, password } = req.body;

    const admin = await Admin.findOne({ mobile });

    if (!admin) {
      return res.status(401).json({
        message: "Invalid mobile number or password"
      });
    }

    const validPassword = await bcrypt.compare(
      password,
      admin.password
    );

    if (!validPassword) {
      return res.status(401).json({
        message: "Invalid mobile number or password"
      });
    }

    req.session.adminId = admin._id;

    res.json({
      success: true,
      message: "Login successful"
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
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

    const admin = await Admin.findById(req.session.adminId);

    const validPassword = await bcrypt.compare(
      oldPassword,
      admin.password
    );

    if (!validPassword) {
      return res.status(400).json({
        message: "Old password is incorrect"
      });
    }

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must contain at least 8 characters"
      });
    }

    admin.password = await bcrypt.hash(newPassword, 12);

    await admin.save();

    res.json({
      success: true,
      message: "Password changed successfully"
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

});


// ADMIN LOGOUT

router.post("/logout", (req, res) => {

  req.session.destroy(() => {

    res.clearCookie("connect.sid");

    res.json({
      success: true,
      message: "Logged out successfully"
    });

  });

});


module.exports = router;