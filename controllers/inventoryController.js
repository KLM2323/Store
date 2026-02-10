const InventoryItem = require("../models/InventoryItem");
const AuditLog = require("../models/AuditLog");

// GET /api/inventory
exports.getAllItems = async (req, res) => {
  try {
    const { search, category, location, lowStock } = req.query;
    const filter = {};

    if (search) {
      filter.itemName = { $regex: search, $options: "i" };
    }
    if (category) filter.category = category;
    if (location) filter.location = location;
    if (lowStock === "true") {
      filter.$expr = { $lte: ["$quantity", "$minStockLevel"] };
    }

    const items = await InventoryItem.find(filter)
      .populate("lastUpdatedBy", "name")
      .sort({ updatedAt: -1 });

    res.json({ items });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/inventory/:id
exports.getItemById = async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id).populate(
      "lastUpdatedBy",
      "name"
    );
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json({ item });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// POST /api/inventory
exports.createItem = async (req, res) => {
  try {
    const { itemName, category, quantity, unit, location, minStockLevel, description } =
      req.body;

    const item = await InventoryItem.create({
      itemName,
      category,
      quantity,
      unit,
      location,
      minStockLevel,
      description,
      lastUpdatedBy: req.user.id,
    });

    await AuditLog.create({
      action: "ITEM_CREATED",
      entity: "INVENTORY",
      entityId: item._id,
      performedBy: req.user.id,
      details: { itemName, category, quantity, unit, location },
    });

    res.status(201).json({ item });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// PUT /api/inventory/:id
exports.updateItem = async (req, res) => {
  try {
    const { itemName, category, unit, location, minStockLevel, description } = req.body;

    const item = await InventoryItem.findByIdAndUpdate(
      req.params.id,
      { itemName, category, unit, location, minStockLevel, description, lastUpdatedBy: req.user.id },
      { new: true, runValidators: true }
    );

    if (!item) return res.status(404).json({ message: "Item not found" });

    await AuditLog.create({
      action: "ITEM_UPDATED",
      entity: "INVENTORY",
      entityId: item._id,
      performedBy: req.user.id,
      details: req.body,
    });

    res.json({ item });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// DELETE /api/inventory/:id
exports.deleteItem = async (req, res) => {
  try {
    const item = await InventoryItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    await AuditLog.create({
      action: "ITEM_DELETED",
      entity: "INVENTORY",
      entityId: item._id,
      performedBy: req.user.id,
      details: { itemName: item.itemName },
    });

    res.json({ message: "Item deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/inventory/categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await InventoryItem.distinct("category");
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/inventory/locations
exports.getLocations = async (req, res) => {
  try {
    const locations = await InventoryItem.distinct("location");
    res.json({ locations });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/inventory/summary
exports.getSummary = async (req, res) => {
  try {
    const totalItems = await InventoryItem.countDocuments();
    const lowStockItems = await InventoryItem.countDocuments({
      $expr: { $lte: ["$quantity", "$minStockLevel"] },
    });
    const categoryBreakdown = await InventoryItem.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 }, totalQuantity: { $sum: "$quantity" } } },
      { $sort: { count: -1 } },
    ]);
    const locationBreakdown = await InventoryItem.aggregate([
      { $group: { _id: "$location", count: { $sum: 1 }, totalQuantity: { $sum: "$quantity" } } },
      { $sort: { count: -1 } },
    ]);

    res.json({ totalItems, lowStockItems, categoryBreakdown, locationBreakdown });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
