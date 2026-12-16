const express = require("express");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const { Readable } = require("stream");
const { pipeline } = require("stream/promises");
const path = require("path");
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
  limits: { fileSize: 15 * 1024 * 1024, files: 11 },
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

function makeSafePdfFileName(originalName) {
  const originalBase = path.basename(originalName || "vehicle-document.pdf");
  const withoutExtension = path.basename(originalBase, path.extname(originalBase));
  const safeBase = withoutExtension
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 70) || "vehicle-document";
  return `${safeBase}.pdf`;
}

function makeCloudinaryPdfPublicId(fileName) {
  // Raw Cloudinary assets need the .pdf extension in their public ID.
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${fileName}`;
}

async function uploadVehiclePdf(file) {
  const fileName = makeSafePdfFileName(file.originalname);
  const publicId = makeCloudinaryPdfPublicId(fileName);
  const result = await uploadBufferToCloudinary(file, {
    folder: "vehiclesbazaar/pdfs",
    resource_type: "raw",
    public_id: publicId,
    use_filename: false,
    unique_filename: false,
    overwrite: false
  });

  return {
    pdfUrl: result.secure_url,
    pdfPublicId: result.public_id,
    pdfFileName: fileName
  };
}

const editableFields = [
  "type", "name", "model", "year", "price", "kilometers", "owner",
  "colour", "transmission", "fuel", "location", "dealer", "dealerWhatsApp",
  "registrationNo", "fitness", "permit", "tax"
];

function getVehicleUpdates(body) {
  const updates = {};
  editableFields.forEach(field => {
    if (body[field] !== undefined) updates[field] = body[field];
  });
  if (updates.year !== undefined) {
    updates.year = updates.year === "" ? undefined : Number(updates.year);
  }
  if (updates.price !== undefined) {
    updates.price = updates.price === "" ? undefined : Number(updates.price);
  }
  if (body.published !== undefined) {
    updates.published = body.published === true || body.published === "true";
  }
  return updates;
}

// PUBLIC: only published vehicles are returned. PDF URLs and IDs are excluded.
router.get("/", async (req, res) => {
  try {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
    const vehicles = await Vehicle.find({ published: true })
      .select("-pdfUrl -pdfPublicId -pdfFileName")
      .sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADMIN: all vehicle listings and their private document metadata.
router.get("/admin", auth, async (req, res) => {
  try {
    const vehicles = await Vehicle.find().sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADMIN ONLY: stream a PDF through the authenticated backend.
// ?download=1 downloads the file; without it the PDF opens in the browser.
router.get("/:id/pdf", auth, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).select("pdfUrl pdfFileName");
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found." });
    if (!vehicle.pdfUrl) return res.status(404).json({ message: "No PDF is attached to this vehicle." });

    const upstream = await fetch(vehicle.pdfUrl);
    if (!upstream.ok || !upstream.body) {
      return res.status(502).json({ message: "Could not retrieve the PDF from cloud storage." });
    }

    const fileName = makeSafePdfFileName(vehicle.pdfFileName || "vehicle-document.pdf");
    const disposition = req.query.download === "1" ? "attachment" : "inline";
    const encodedFileName = encodeURIComponent(fileName);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `${disposition}; filename="${fileName}"; filename*=UTF-8''${encodedFileName}`);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");

    await pipeline(Readable.fromWeb(upstream.body), res);
  } catch (error) {
    if (!res.headersSent) {
      res.status(500).json({ message: error.message || "Could not open the PDF." });
    } else {
      res.destroy(error);
    }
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

    const pdfDetails = pdfFile ? await uploadVehiclePdf(pdfFile) : {};

    const vehicle = await Vehicle.create({
      ...updates,
      images: imageResults.map(result => result.secure_url),
      ...pdfDetails
    });

    res.status(201).json({ success: true, message: "Vehicle added successfully.", vehicle });
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not add vehicle." });
  }
});

// ADMIN: edit a vehicle. Existing images/PDF are retained unless replaced.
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
      Object.assign(updates, await uploadVehiclePdf(pdfFile));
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