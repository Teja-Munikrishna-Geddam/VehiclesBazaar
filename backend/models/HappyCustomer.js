const mongoose = require("mongoose");

const happyCustomerSchema = new mongoose.Schema(
  {
    caption: {
      type: String,
      trim: true,
      default: "Happy Customer"
    },
    image: {
      type: String,
      required: true
    },
    imagePublicId: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("HappyCustomer", happyCustomerSchema);