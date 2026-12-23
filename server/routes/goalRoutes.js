const express = require("express");
const { addGoal, getGoals, deleteGoal } = require("../controllers/goalController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.route("/").get(getGoals).post(addGoal);
router.route("/:id").delete(deleteGoal);

module.exports = router;