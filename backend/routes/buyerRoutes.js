const router = require("express").Router();
const c = require("../controllers/buyerController");
const upload = require("../middleware/uploadMiddleware");
const { protect, authorize } = require("../middleware/authMiddleware");
router.use(protect);
router.get("/:id", c.getOne);
router.get("/", c.getAll);
router.post("/", upload.single("photo"), c.create);          // field name in FormData must be "photo"
router.put("/:id", authorize("admin"), upload.single("photo"), c.update);
router.delete("/:id", authorize("admin"), c.remove);
module.exports = router;
