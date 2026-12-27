const express = require("express");
const { updateSettings } = require("../controllers/settingsController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.put("/", updateSettings);

module.exports = router;