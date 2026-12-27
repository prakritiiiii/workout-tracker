const muscleGroups = [
  "chest",
  "back",
  "shoulders",
  "biceps",
  "triceps",
  "forearms",
  "abs",
  "quads",
  "hamstrings",
  "glutes",
  "calves",
  "full body",
  "cardio",
];

const equipmentList = [
  "barbell",
  "dumbbell",
  "machine",
  "cable",
  "kettlebell",
  "band",
  "bodyweight",
  "other",
];

// what gets logged for each set of this exercise
const exerciseTypes = [
  "weight_reps",
  "bodyweight_reps",
  "duration",
  "distance_duration",
];

// lowercase, single-spaced version of a name, used to catch duplicates
const nameToKey = (name) => name.trim().replace(/\s+/g, " ").toLowerCase();

module.exports = { muscleGroups, equipmentList, exerciseTypes, nameToKey };