const { DataTypes: T } = require("sequelize");
const db = require("../config/db");
module.exports = db.define("Activity", {
  id: { type: T.UUID, defaultValue: T.UUIDV4, primaryKey: true },
  user: { type: T.STRING, allowNull: false },
  action: { type: T.ENUM("add", "edit", "delete"), allowNull: false },
  entity: { type: T.STRING, allowNull: false },
  entityId: { type: T.UUID, allowNull: false },
  timestamp: { type: T.DATE, allowNull: false, defaultValue: T.NOW },
}, { tableName: "activities" });
