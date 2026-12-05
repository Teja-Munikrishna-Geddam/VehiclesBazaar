const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["Cars", "Bikes", "Scooters"],
    required: true
  },
  name: { type: String, required: true, trim: true },
  model: String,
  year: Number,
  price: Number,
  kilometers: String,
  owner: String,
  colour: String,
  transmission: String,
  fuel: String,
  location: String,
  dealer: String,
  dealerWhatsApp: { type: String, trim: true, default: "" },
  registrationNo: String,
  fitness: String,
  permit: String,
  tax: String,
  images: { type: [String], default: [] },

  // PDF fields are returned only by admin API endpoints.
  pdfUrl: { type: String, default: "" },
  pdfPublicId: { type: String, default: "" },
  pdfFileName: { type: String, default: "" },

  published: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Vehicle", vehicleSchema);
