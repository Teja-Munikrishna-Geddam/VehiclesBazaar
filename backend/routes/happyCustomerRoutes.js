const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const { Readable } = require("stream");
const HappyCustomer = require("../models/HappyCustomer");
const auth = require("../middleware/auth");

const router = express.Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024, files: 10 },
  fileFilter: (req, file, callback) => {
    if (!file.mimetype.startsWith("image/")) {
      return callback(new Error("Only image files are allowed for happy customers."));
    }
    callback(null, true);
  }
});

function uploadBufferToCloudinary(file, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    Readable.from(file.buffer).pipe(stream);
  });
}

// PUBLIC: get all happy customer photos for the slider.
router.get("/", async (req, res) => {
  try {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
    const customers = await HappyCustomer.find().sort({ createdAt: -1 });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message || "Could not load happy customers." });
  }
});

// ADMIN: add one or more happy customer photos.
router.post("/", auth, upload.array("images", 10), async (req, res) => {
  try {
    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ message: "Please select at least one image." });
    }

    const caption = String(req.body.caption || "").trim() || "Happy Customer";

    const uploads = await Promise.all(
      files.map(file =>
        uploadBufferToCloudinary(file, {
          folder: "vehiclesbazaar/happy-customers",
          resource_type: "image"
        })
      )
    );

    const created = await HappyCustomer.insertMany(
      uploads.map(result => ({
        caption,
        image: result.secure_url,
        imagePublicId: result.public_id || ""
      }))
    );

    res.status(201).json({
      success: true,
      message: "Happy customer photo(s) added successfully.",
      customers: created
    });
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not add happy customer photo." });
  }
});

// ADMIN: delete a happy customer photo by ID.
router.delete("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid happy customer ID." });
    }

    const customer = await HappyCustomer.findByIdAndDelete(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: "Happy customer record not found." });
    }

    if (customer.imagePublicId) {
      try {
        await cloudinary.uploader.destroy(customer.imagePublicId, { resource_type: "image" });
      } catch {
        // Ignore Cloudinary cleanup error if already removed
      }
    }

    res.json({ success: true, message: "Happy customer photo deleted." });
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not delete happy customer photo." });
  }
});

module.exports = router;