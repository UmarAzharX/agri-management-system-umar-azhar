const { Maintenance } = require("../models/associations");
module.exports = require("../utils/crudFactory")(Maintenance, "maintenance");
