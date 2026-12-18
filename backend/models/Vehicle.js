const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      trim: true,
      default: "5 Seater"
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    model: {
      type: String,
      trim: true,
      default: ""
    },
    year: {
      type: Number,
      default: () => new Date().getFullYear()
    },
    price: {
      type: Number,
      required: true
    },
    kilometers: {
      type: String,
      trim: true,
      default: ""
    },
    owner: {
      type: String,
      trim: true,
      default: ""
    },
    colour: {
      type: String,
      trim: true,
      default: ""
    },
    transmission: {
      type: String,
      trim: true,
      default: ""
    },
    fuel: {
      type: String,
      trim: true,
      default: ""
    },
    location: {
      type: String,
      trim: true,
      default: ""
    },
    dealer: {
      type: String,
      trim: true,
      default: ""
    },
    dealerWhatsApp: {
      type: String,
      trim: true,
      default: ""
    },
    registrationNo: {
      type: String,
      trim: true,
      default: ""
    },
    fitness: {
      type: String,
      trim: true,
      default: ""
    },
    permit: {
      type: String,
      trim: true,
      default: ""
    },
    tax: {
      type: String,
      trim: true,
      default: ""
    },
    puc: {
      type: String,
      trim: true,
      default: ""
    },
    insurance: {
      type: String,
      trim: true,
      default: ""
    },
    images: {
      type: [String],
      default: []
    },
    imagePublicIds: {
      type: [String],
      default: []
    },
    pdfUrl: {
      type: String,
      default: ""
    },
    pdfPublicId: {
      type: String,
      default: ""
    },
    pdfFileName: {
      type: String,
      default: ""
    },
    published: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Vehicle", vehicleSchema);