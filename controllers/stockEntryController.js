const StockEntry = require("../models/StockEntry");
const InventoryItem = require("../models/InventoryItem");
const AuditLog = require("../models/AuditLog");

// POST /api/stock-entries
exports.createStockEntry = async (req, res) => {
  try {
    const { item, entryType, quantity, remarks } = req.body;

    // Validate the item exists
    const inventoryItem = await InventoryItem.findById(item);
    if (!inventoryItem) {
      return res.status(404).json({ message: "Inventory item not found" });
    }

    // For outward, check sufficient stock
    if (entryType === "OUTWARD" && inventoryItem.quantity < quantity) {
      return res.status(400).json({
        message: `Insufficient stock. Available: ${inventoryItem.quantity}`,
      });
    }

    // Create the stock entry
    const stockEntry = await StockEntry.create({
      item,
      entryType,
      quantity,
      remarks,
      performedBy: req.user.id,
    });

    // Update inventory quantity
    const qtyChange = entryType === "INWARD" ? quantity : -quantity;
    inventoryItem.quantity += qtyChange;
    inventoryItem.lastUpdatedBy = req.user.id;
    await inventoryItem.save();

    await AuditLog.create({
      action: `STOCK_${entryType}`,
      entity: "STOCK_ENTRY",
      entityId: stockEntry._id,
      performedBy: req.user.id,
      details: {
        itemName: inventoryItem.itemName,
        entryType,
        quantity,
        newQuantity: inventoryItem.quantity,
      },
    });

    const populated = await stockEntry.populate([
      { path: "item", select: "itemName category unit location" },
      { path: "performedBy", select: "name" },
    ]);

    res.status(201).json({ stockEntry: populated });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/stock-entries
exports.getStockEntries = async (req, res) => {
  try {
    const { itemId, entryType, startDate, endDate } = req.query;
    const filter = {};

    if (itemId) filter.item = itemId;
    if (entryType) filter.entryType = entryType;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const entries = await StockEntry.find(filter)
      .populate("item", "itemName category unit location")
      .populate("performedBy", "name")
      .sort({ createdAt: -1 });

    res.json({ entries });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/stock-entries/my-entries
exports.getMyEntries = async (req, res) => {
  try {
    const entries = await StockEntry.find({ performedBy: req.user.id })
      .populate("item", "itemName category unit location")
      .populate("performedBy", "name")
      .sort({ createdAt: -1 });

    res.json({ entries });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
