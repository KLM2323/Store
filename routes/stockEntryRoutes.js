const express = require("express");
const router = express.Router();
const {
  createStockEntry,
  getStockEntries,
  getMyEntries,
} = require("../controllers/stockEntryController");
const { authenticate, authorize } = require("../middleware/auth");

router.use(authenticate);

router.get("/", authorize("ADMIN", "STOREKEEPER"), getStockEntries);
router.get("/my-entries", authorize("STOREKEEPER"), getMyEntries);
router.post("/", authorize("STOREKEEPER"), createStockEntry);

module.exports = router;
