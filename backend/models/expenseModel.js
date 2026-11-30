const { DataTypes: T } = require("sequelize");
const db = require("../config/db");
module.exports = db.define("Expense", {
  id: { type: T.UUID, defaultValue: T.UUIDV4, primaryKey: true },
  cropId: { type: T.UUID, allowNull: true },
  category: { type: T.ENUM("Seeds", "Fertilizer", "Labour", "Fuel", "Repair", "Other"), allowNull: false },
  amount: { type: T.DECIMAL(12,2), allowNull: false, validate: { min: 0 } },
  date: { type: T.DATEONLY, allowNull: false },
  note: { type: T.STRING, allowNull: true },
}, { tableName: "expenses" });
