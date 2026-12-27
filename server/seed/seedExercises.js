const Exercise = require("../models/Exercise");
const builtIn = require("./exercises");
const { nameToKey } = require("../utils/exerciseOptions");

// adds or refreshes the built-in exercises; safe to run every time the server starts
async function seedExercises() {
  try {
    const operations = builtIn.map((item) => {
      const nameKey = nameToKey(item.name);
      return {
        updateOne: {
          filter: { user: null, nameKey },
          update: { $set: { ...item, nameKey } },
          upsert: true,
        },
      };
    });

    await Exercise.bulkWrite(operations);
    console.log(`Exercise library ready (${builtIn.length} built-in exercises)`);
  } catch (error) {
    console.error("Could not load the built-in exercises:", error.message);
  }
}

module.exports = seedExercises;