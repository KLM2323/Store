const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");
const InventoryItem = require("./models/InventoryItem");

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    // Clear existing data
    await User.deleteMany({});
    await InventoryItem.deleteMany({});

    // Create default admin
    const admin = await User.create({
      name: "Admin User",
      email: "admin@store.com",
      password: "admin123",
      role: "ADMIN",
    });

    // Create store keeper
    const storekeeper = await User.create({
      name: "Store Keeper",
      email: "keeper@store.com",
      password: "keeper123",
      role: "STOREKEEPER",
    });

    // Create employee
    const employee = await User.create({
      name: "John Employee",
      email: "employee@store.com",
      password: "employee123",
      role: "EMPLOYEE",
    });

    // Create sample inventory items
    const items = await InventoryItem.insertMany([
      {
        itemName: "Laptop Dell Inspiron",
        category: "Electronics",
        quantity: 25,
        unit: "Pieces",
        location: "Warehouse A",
        minStockLevel: 5,
        description: "Dell Inspiron 15 laptops",
        lastUpdatedBy: admin._id,
      },
      {
        itemName: "Office Chair",
        category: "Furniture",
        quantity: 50,
        unit: "Pieces",
        location: "Warehouse B",
        minStockLevel: 10,
        description: "Ergonomic office chairs",
        lastUpdatedBy: admin._id,
      },
      {
        itemName: "A4 Paper Ream",
        category: "Stationery",
        quantity: 200,
        unit: "Reams",
        location: "Store Room 1",
        minStockLevel: 50,
        description: "A4 size paper reams",
        lastUpdatedBy: admin._id,
      },
      {
        itemName: "Printer Ink Cartridge",
        category: "Stationery",
        quantity: 8,
        unit: "Pieces",
        location: "Store Room 1",
        minStockLevel: 10,
        description: "HP ink cartridge black",
        lastUpdatedBy: admin._id,
      },
      {
        itemName: "Monitor 24 inch",
        category: "Electronics",
        quantity: 15,
        unit: "Pieces",
        location: "Warehouse A",
        minStockLevel: 5,
        description: "24 inch LED monitors",
        lastUpdatedBy: admin._id,
      },
      {
        itemName: "Whiteboard Marker",
        category: "Stationery",
        quantity: 3,
        unit: "Boxes",
        location: "Store Room 2",
        minStockLevel: 5,
        description: "Assorted color whiteboard markers",
        lastUpdatedBy: admin._id,
      },
    ]);

    console.log("✅ Seed data created successfully!");
    console.log("");
    console.log("=== Default Login Credentials ===");
    console.log("Admin:       admin@store.com / admin123");
    console.log("StoreKeeper: keeper@store.com / keeper123");
    console.log("Employee:    employee@store.com / employee123");
    console.log("");
    console.log(`Created ${items.length} inventory items`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed error:", error.message);
    process.exit(1);
  }
};

seedData();
