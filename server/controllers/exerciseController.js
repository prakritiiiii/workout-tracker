const mongoose = require("mongoose");
const Exercise = require("../models/Exercise");
const {
  muscleGroups,
  equipmentList,
  exerciseTypes,
  nameToKey,
} = require("../utils/exerciseOptions");

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const handleError = (error, res) => {
  if (error.name === "ValidationError") {
    const message = Object.values(error.errors)
      .map((err) => err.message)
      .join(", ");
    return res.status(400).json({ message });
  }
  console.error(error);
  res.status(500).json({ message: "Something went wrong, please try again" });
};

const duplicateMessage = "An exercise with this name already exists";

// checks the request body and returns clean values, or an error message
function readExercise(body) {
  const { name, muscleGroup, equipment, type, instructions } = body || {};

  if (typeof name !== "string" || !name.trim()) {
    return { error: "Exercise name is required" };
  }
  const cleanName = name.trim().replace(/\s+/g, " ");
  if (cleanName.length > 60) {
    return { error: "Exercise name is too long" };
  }
  if (!muscleGroups.includes(muscleGroup)) {
    return { error: "Pick a valid muscle group" };
  }
  if (!equipmentList.includes(equipment)) {
    return { error: "Pick valid equipment" };
  }
  if (!exerciseTypes.includes(type)) {
    return { error: "Pick a valid exercise type" };
  }
  if (instructions !== undefined && typeof instructions !== "string") {
    return { error: "Instructions must be text" };
  }
  if (instructions && instructions.length > 1000) {
    return { error: "Instructions are too long" };
  }

  return {
    data: {
      name: cleanName,
      muscleGroup,
      equipment,
      type,
      instructions: (instructions || "").trim(),
    },
  };
}

// built-in exercises plus this person's own
const getExercises = async (req, res) => {
  try {
    const exercises = await Exercise.find({
      $or: [{ user: null }, { user: req.user._id }],
    }).sort({ nameKey: 1 });

    res.json(exercises);
  } catch (error) {
    handleError(error, res);
  }
};

const createExercise = async (req, res) => {
  try {
    const { error, data } = readExercise(req.body);
    if (error) return res.status(400).json({ message: error });

    const nameKey = nameToKey(data.name);
    const clash = await Exercise.findOne({
      nameKey,
      $or: [{ user: null }, { user: req.user._id }],
    });
    if (clash) return res.status(400).json({ message: duplicateMessage });

    const exercise = await Exercise.create({
      ...data,
      nameKey,
      user: req.user._id,
    });
    res.status(201).json(exercise);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: duplicateMessage });
    }
    handleError(error, res);
  }
};

const updateExercise = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: "Exercise not found" });
    }

    // only your own custom exercises can be changed
    const exercise = await Exercise.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!exercise) {
      return res.status(404).json({ message: "Exercise not found" });
    }

    const { error, data } = readExercise(req.body);
    if (error) return res.status(400).json({ message: error });

    const nameKey = nameToKey(data.name);
    const clash = await Exercise.findOne({
      _id: { $ne: exercise._id },
      nameKey,
      $or: [{ user: null }, { user: req.user._id }],
    });
    if (clash) return res.status(400).json({ message: duplicateMessage });

    Object.assign(exercise, data, { nameKey });
    await exercise.save();
    res.json(exercise);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: duplicateMessage });
    }
    handleError(error, res);
  }
};

const deleteExercise = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: "Exercise not found" });
    }

    const exercise = await Exercise.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!exercise) {
      return res.status(404).json({ message: "Exercise not found" });
    }

    res.json({ message: "Exercise deleted" });
  } catch (error) {
    handleError(error, res);
  }
};

module.exports = {
  getExercises,
  createExercise,
  updateExercise,
  deleteExercise,
};