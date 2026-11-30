const { DataTypes: T } = require("sequelize");
const db = require("../config/db");
module.exports = db.define("Maintenance", {
  id: { type: T.UUID, defaultValue: T.UUIDV4, primaryKey: true },
  equipmentId: { type: T.UUID, allowNull: false },
  date: { type: T.DATEONLY, allowNull: false },
  description: { type: T.STRING, allowNull: false },
  cost: { type: T.DECIMAL(12,2), allowNull: false, validate: { min: 0 } },
  performedBy: { type: T.STRING, allowNull: false },
}, { tableName: "maintenance" });
