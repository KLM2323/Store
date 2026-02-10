const mongoose = require("mongoose");

const stockEntrySchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InventoryItem",
      required: [true, "Item reference is required"],
    },
    entryType: {
      type: String,
      enum: ["INWARD", "OUTWARD"],
      required: [true, "Entry type is required"],
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: 1,
    },
    remarks: {
      type: String,
      trim: true,
      default: "",
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("StockEntry", stockEntrySchema);
