const mongoose = require("mongoose");

const inventoryItemSchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    unit: {
      type: String,
      required: [true, "Unit is required"],
      trim: true,
    },
    location: {
      type: String,
      required: [true, "Location / Store is required"],
      trim: true,
    },
    minStockLevel: {
      type: Number,
      default: 10,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    lastUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

// Virtual for low stock check
inventoryItemSchema.virtual("isLowStock").get(function () {
  return this.quantity <= this.minStockLevel;
});

inventoryItemSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("InventoryItem", inventoryItemSchema);
