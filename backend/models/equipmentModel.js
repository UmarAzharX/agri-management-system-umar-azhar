const { DataTypes: T } = require("sequelize");
const db = require("../config/db");
module.exports = db.define("Equipment", {
  id: { type: T.UUID, defaultValue: T.UUIDV4, primaryKey: true },
  name: { type: T.STRING, allowNull: false },
  type: { type: T.STRING, allowNull: false },
  purchaseDate: { type: T.DATEONLY, allowNull: false },
  status: { type: T.ENUM("Active", "Under Repair", "Idle"), allowNull: false },
  lastServiceDate: { type: T.DATEONLY, allowNull: true },
  serviceIntervalDays: { type: T.INTEGER, allowNull: false },
  notes: { type: T.STRING, allowNull: true },
}, { tableName: "equipment" });
