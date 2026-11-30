const { Order } = require("../models/associations");
module.exports = require("../utils/crudFactory")(Order, "order");
