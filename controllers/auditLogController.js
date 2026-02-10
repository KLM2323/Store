const AuditLog = require("../models/AuditLog");

// GET /api/audit-logs
exports.getAuditLogs = async (req, res) => {
  try {
    const { entity, limit = 100 } = req.query;
    const filter = {};
    if (entity) filter.entity = entity;

    const logs = await AuditLog.find(filter)
      .populate("performedBy", "name email role")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({ logs });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
