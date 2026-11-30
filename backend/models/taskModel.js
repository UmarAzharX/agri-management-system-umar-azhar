const { DataTypes: T } = require("sequelize");
const db = require("../config/db");
module.exports = db.define("Task", {
  id: { type: T.UUID, defaultValue: T.UUIDV4, primaryKey: true },
  title: { type: T.STRING, allowNull: false },
  type: { type: T.ENUM("Irrigation", "Fertilizer", "Spraying", "Labour"), allowNull: false },
  cropId: { type: T.UUID, allowNull: true },
  dueDate: { type: T.DATEONLY, allowNull: false },
  status: { type: T.ENUM("Pending", "Done", "Overdue"), allowNull: false },
}, { tableName: "tasks" });
