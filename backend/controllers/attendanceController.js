const { Attendance } = require("../models/associations");
module.exports = require("../utils/crudFactory")(Attendance, "attendance");
