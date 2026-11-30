const router = require("express").Router();
const { Activity } = require("../models/associations");
const { protect } = require("../middleware/authMiddleware");
router.get("/", protect, require("../utils/crudFactory")(Activity, "activity").getAll);
module.exports = router;
