const { DataTypes: T } = require("sequelize");
const db = require("../config/db");
module.exports = db.define("Buyer", {
  id: { type: T.UUID, defaultValue: T.UUIDV4, primaryKey: true },
  name: { type: T.STRING, allowNull: false },
  cnic: { type: T.STRING, allowNull: false, unique: true },
  photoUrl: { type: T.STRING, allowNull: false },
  cropId: { type: T.UUID, allowNull: false },
  quantity: { type: T.DECIMAL(12,2), allowNull: false, validate: { min: 0 } },
  saleAmount: { type: T.DECIMAL(12,2), allowNull: true, validate: { min: 0 } },
  date: { type: T.DATEONLY, allowNull: false },
}, { tableName: "buyers" });
