const { Expense } = require("../models/associations");
module.exports = require("../utils/crudFactory")(Expense, "expense");
