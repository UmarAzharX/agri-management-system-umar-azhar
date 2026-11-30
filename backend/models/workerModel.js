const { DataTypes: T } = require("sequelize");
const db = require("../config/db");
module.exports = db.define("Worker", {
  id: { type: T.UUID, defaultValue: T.UUIDV4, primaryKey: true },
  fullName: { type: T.STRING, allowNull: false },
  cnic: { type: T.STRING, allowNull: false, unique: true },
  phone: { type: T.STRING, allowNull: false },
  role: { type: T.STRING, allowNull: false },
  dailyWage: { type: T.DECIMAL(12,2), allowNull: false, validate: { min: 0 } },
  joinDate: { type: T.DATEONLY, allowNull: false },
  status: { type: T.ENUM("Active", "Inactive"), allowNull: false },
}, { tableName: "workers" });
