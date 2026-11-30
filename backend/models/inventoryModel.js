const { DataTypes: T } = require("sequelize");
const db = require("../config/db");
module.exports = db.define("Inventory", {
  id: { type: T.UUID, defaultValue: T.UUIDV4, primaryKey: true },
  item: { type: T.STRING, allowNull: false },
  type: { type: T.ENUM("Fertilizer", "Pesticide", "Seed"), allowNull: false },
  qty: { type: T.DECIMAL(12,2), allowNull: false, validate: { min: 0 } },
  minQty: { type: T.DECIMAL(12,2), allowNull: false, validate: { min: 0 } },
  unit: { type: T.STRING, allowNull: false },
}, { tableName: "inventory" });
