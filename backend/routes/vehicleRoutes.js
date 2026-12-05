const express = require("express");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const { Readable } = require("stream");
const Vehicle = require("../models/Vehicle");
const auth = require("../middleware/auth");

const router = express.Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024,
    files: 11
  },
  fileFilter: (req, file, callback) => {
    if (file.fieldname === "images" && !file.mimetype.startsWith("image/")) {
      return callback(new Error("Only image files are allowed in the images field."));
    }
    if (file.fieldname === "vehiclePdf" && file.mimetype !== "application/pdf") {
      return callback(new Error("The vehicle document must be a PDF file."));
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

const editableFields = [
  "type", "name", "model", "year", "price", "kilometers", "owner",
  "colour", "transmission", "fuel", "location", "dealer",
  "registrationNo", "fitness", "permit", "tax"
];

function getVehicleUpdates(body) {
  const updates = {};
  editableFields.forEach(field => {
    if (body[field] !== undefined) updates[field] = body[field];
  });
  if (updates.year !== undefined) updates.year = updates.year === "" ? undefined : Number(updates.year);
  if (updates.price !== undefined) updates.price = updates.price === "" ? undefined : Number(updates.price);
  if (body.published !== undefined) updates.published = body.published === true || body.published === "true";
  return updates;
}

// PUBLIC: only published listings are returned.
router.get("/", async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ published: true }).sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADMIN: return all listings.
router.get("/admin", auth, async (req, res) => {
  try {
    const vehicles = await Vehicle.find().sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADMIN: add a vehicle with optional images and PDF.
router.post("/", auth, upload.fields([
  { name: "images", maxCount: 10 },
  { name: "vehiclePdf", maxCount: 1 }
]), async (req, res) => {
  try {
    const updates = getVehicleUpdates(req.body);
    if (!updates.type || !updates.name) {
      return res.status(400).json({ message: "Vehicle category and vehicle name are required." });
    }

    const imageFiles = req.files?.images || [];
    const pdfFile = req.files?.vehiclePdf?.[0];

    const imageResults = await Promise.all(imageFiles.map(file =>
      uploadBufferToCloudinary(file, {
        folder: "vehiclesbazaar/images",
        resource_type: "image"
      })
    ));

    let pdfResult = null;
    if (pdfFile) {
      pdfResult = await uploadBufferToCloudinary(pdfFile, {
        folder: "vehiclesbazaar/pdfs",
        resource_type: "raw",
        use_filename: true,
        unique_filename: true
      });
    }

    const vehicle = await Vehicle.create({
      ...updates,
      images: imageResults.map(result => result.secure_url),
      pdfUrl: pdfResult?.secure_url || "",
      pdfPublicId: pdfResult?.public_id || ""
    });

    res.status(201).json({ success: true, message: "Vehicle added successfully.", vehicle });
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not add vehicle." });
  }
});

// ADMIN: edit a vehicle. Existing images/PDF are retained unless replacements are uploaded.
router.put("/:id", auth, upload.fields([
  { name: "images", maxCount: 10 },
  { name: "vehiclePdf", maxCount: 1 }
]), async (req, res) => {
  try {
    const updates = getVehicleUpdates(req.body);
    const imageFiles = req.files?.images || [];
    const pdfFile = req.files?.vehiclePdf?.[0];

    if (imageFiles.length) {
      const imageResults = await Promise.all(imageFiles.map(file =>
        uploadBufferToCloudinary(file, {
          folder: "vehiclesbazaar/images",
          resource_type: "image"
        })
      ));
      updates.images = imageResults.map(result => result.secure_url);
    }

    if (pdfFile) {
      const pdfResult = await uploadBufferToCloudinary(pdfFile, {
        folder: "vehiclesbazaar/pdfs",
        resource_type: "raw",
        use_filename: true,
        unique_filename: true
      });
      updates.pdfUrl = pdfResult.secure_url;
      updates.pdfPublicId = pdfResult.public_id;
    }

    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!vehicle) return res.status(404).json({ message: "Vehicle not found." });
    res.json({ success: true, message: "Vehicle updated successfully.", vehicle });
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not update vehicle." });
  }
});

// ADMIN: delete a vehicle record.
router.delete("/:id", auth, async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found." });
    res.json({ success: true, message: "Vehicle deleted successfully." });
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not delete vehicle." });
  }
});

module.exports = router;
