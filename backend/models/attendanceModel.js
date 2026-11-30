const { DataTypes: T } = require("sequelize");
const db = require("../config/db");
module.exports = db.define("Attendance", {
  id: { type: T.UUID, defaultValue: T.UUIDV4, primaryKey: true },
  workerId: { type: T.UUID, allowNull: false },
  date: { type: T.DATEONLY, allowNull: false },
  status: { type: T.ENUM("Present", "Absent", "Half-day", "Leave"), allowNull: false },
  note: { type: T.STRING, allowNull: true },
}, { tableName: "attendance", indexes: [{ unique: true, fields: ["workerId", "date"] }] });
