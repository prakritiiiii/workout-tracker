const mongoose = require("mongoose");
const Workout = require("../models/Workout");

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

const addWorkout = async (req, res) => {
  try {
    const { title, date, exercises, notes } = req.body;
    const workout = await Workout.create({
      user: req.user._id,
      title,
      date,
      exercises,
      notes,
    });
    res.status(201).json(workout);
  } catch (error) {
    handleError(error, res);
  }
};

const getWorkouts = async (req, res) => {
  try {
    const workouts = await Workout.find({ user: req.user._id }).sort({
      date: -1,
    });
    res.json(workouts);
  } catch (error) {
    handleError(error, res);
  }
};

const getWorkout = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: "Workout not found" });
    }

    const workout = await Workout.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!workout) {
      return res.status(404).json({ message: "Workout not found" });
    }
    res.json(workout);
  } catch (error) {
    handleError(error, res);
  }
};

const updateWorkout = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: "Workout not found" });
    }

    const workout = await Workout.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!workout) {
      return res.status(404).json({ message: "Workout not found" });
    }

    const { title, date, exercises, notes } = req.body;
    if (title !== undefined) workout.title = title;
    if (date !== undefined) workout.date = date;
    if (exercises !== undefined) workout.exercises = exercises;
    if (notes !== undefined) workout.notes = notes;

    await workout.save();
    res.json(workout);
  } catch (error) {
    handleError(error, res);
  }
};

const deleteWorkout = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: "Workout not found" });
    }

    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!workout) {
      return res.status(404).json({ message: "Workout not found" });
    }
    res.json({ message: "Workout deleted" });
  } catch (error) {
    handleError(error, res);
  }
};

module.exports = {
  addWorkout,
  getWorkouts,
  getWorkout,
  updateWorkout,
  deleteWorkout,
};