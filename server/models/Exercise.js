const mongoose = require("mongoose");
const {
  muscleGroups,
  equipmentList,
  exerciseTypes,
} = require("../utils/exerciseOptions");

const exerciseSchema = new mongoose.Schema(
  {
    // null means a built-in exercise that everyone can see
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    name: {
      type: String,
      required: [true, "Exercise name is required"],
      trim: true,
      maxlength: [60, "Exercise name is too long"],
    },
    nameKey: { type: String, required: true },
    muscleGroup: {
      type: String,
      required: [true, "Pick a muscle group"],
      enum: { values: muscleGroups, message: "Pick a valid muscle group" },
    },
    equipment: {
      type: String,
      required: [true, "Pick the equipment"],
      enum: { values: equipmentList, message: "Pick valid equipment" },
    },
    type: {
      type: String,
      required: [true, "Pick how this exercise is logged"],
      enum: { values: exerciseTypes, message: "Pick a valid exercise type" },
    },
    instructions: {
      type: String,
      trim: true,
      maxlength: [1000, "Instructions are too long"],
      default: "",
    },
  },
  { timestamps: true }
);

// one name per person, and one name among the built-ins
exerciseSchema.index({ user: 1, nameKey: 1 }, { unique: true });

module.exports = mongoose.model("Exercise", exerciseSchema);