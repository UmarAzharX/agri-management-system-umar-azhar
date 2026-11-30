const { DataTypes: T } = require("sequelize");
const db = require("../config/db");
module.exports = db.define("Order", {
  id: { type: T.UUID, defaultValue: T.UUIDV4, primaryKey: true },
  cropId: { type: T.UUID, allowNull: false },
  quantity: { type: T.DECIMAL(12,2), allowNull: false, validate: { min: 0 } },
  orderDate: { type: T.DATEONLY, allowNull: false },
  status: { type: T.ENUM("Pending", "Delivered", "Cancelled"), allowNull: false },
}, { tableName: "orders" });
