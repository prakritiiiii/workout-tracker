const express = require("express");
const {
  getExercises,
  createExercise,
  updateExercise,
  deleteExercise,
} = require("../controllers/exerciseController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.route("/").get(getExercises).post(createExercise);
router.route("/:id").put(updateExercise).delete(deleteExercise);

module.exports = router;