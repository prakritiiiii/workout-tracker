export const muscleGroups = [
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

export const equipmentList = [
  "barbell",
  "dumbbell",
  "machine",
  "cable",
  "kettlebell",
  "band",
  "bodyweight",
  "other",
];

export const exerciseTypes = [
  { value: "weight_reps", label: "Weight and reps" },
  { value: "bodyweight_reps", label: "Bodyweight reps" },
  { value: "duration", label: "Time only" },
  { value: "distance_duration", label: "Distance and time" },
];

export const capitalize = (text) =>
  text.charAt(0).toUpperCase() + text.slice(1);

export const typeLabel = (value) =>
  exerciseTypes.find((type) => type.value === value)?.label || value;