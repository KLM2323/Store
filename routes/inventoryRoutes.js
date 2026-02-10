const express = require("express");
const router = express.Router();
const {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  getCategories,
  getLocations,
  getSummary,
} = require("../controllers/inventoryController");
const { authenticate, authorize } = require("../middleware/auth");

router.use(authenticate);

// All authenticated users can view
router.get("/", getAllItems);
router.get("/categories", getCategories);
router.get("/locations", getLocations);
router.get("/summary", authorize("ADMIN"), getSummary);
router.get("/:id", getItemById);

// Only ADMIN can create, update, delete items
router.post("/", authorize("ADMIN"), createItem);
router.put("/:id", authorize("ADMIN", "STOREKEEPER"), updateItem);
router.delete("/:id", authorize("ADMIN"), deleteItem);

module.exports = router;
