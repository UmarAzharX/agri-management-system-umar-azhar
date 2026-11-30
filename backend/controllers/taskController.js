const { Task } = require("../models/associations");
module.exports = require("../utils/crudFactory")(Task, "task");
