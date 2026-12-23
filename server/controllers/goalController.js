const mongoose = require("mongoose");
const Goal = require("../models/Goal");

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

const addGoal = async (req, res) => {
  try {
    const { exercise, targetWeight } = req.body;
    const goal = await Goal.create({
      user: req.user._id,
      exercise,
      targetWeight,
    });
    res.status(201).json(goal);
  } catch (error) {
    handleError(error, res);
  }
};

const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(goals);
  } catch (error) {
    handleError(error, res);
  }
};

const deleteGoal = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Goal not found" });
    }

    const goal = await Goal.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }
    res.json({ message: "Goal deleted" });
  } catch (error) {
    handleError(error, res);
  }
};

module.exports = { addGoal, getGoals, deleteGoal };