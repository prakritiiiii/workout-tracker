import { useState } from "react";

const emptyExercise = { name: "", sets: "", reps: "", weight: "" };

const todayString = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
};

function WorkoutForm({ onSubmit, initialWorkout, onCancel }) {
  const isEditing = Boolean(initialWorkout);

  const [title, setTitle] = useState(initialWorkout?.title || "");
  const [date, setDate] = useState(
    initialWorkout ? initialWorkout.date.slice(0, 10) : todayString()
  );
  const [notes, setNotes] = useState(initialWorkout?.notes || "");
  const [exercises, setExercises] = useState(
    initialWorkout
      ? initialWorkout.exercises.map((item) => ({
          name: item.name,
          sets: item.sets,
          reps: item.reps,
          weight: item.weight,
        }))
      : [{ ...emptyExercise }]
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const changeExercise = (index, field, value) => {
    const updated = exercises.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    setExercises(updated);
  };

  const addExerciseRow = () => {
    setExercises([...exercises, { ...emptyExercise }]);
  };

  const removeExerciseRow = (index) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (exercises.length === 0) {
      setError("Add at least one exercise");
      return;
    }

    const cleanExercises = exercises.map((item) => ({
      name: item.name.trim(),
      sets: Number(item.sets),
      reps: Number(item.reps),
      weight: Number(item.weight) || 0,
    }));

    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        date,
        notes: notes.trim(),
        exercises: cleanExercises,
      });

      if (!isEditing) {
        setTitle("");
        setNotes("");
        setExercises([{ ...emptyExercise }]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>{isEditing ? "Edit workout" : "Add a workout"}</h2>

      <input
        type="text"
        placeholder="Workout title (e.g. Chest day)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      />

      {exercises.map((item, index) => (
        <div className="exercise-row" key={index}>
          <input
            type="text"
            placeholder="Exercise"
            value={item.name}
            onChange={(e) => changeExercise(index, "name", e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Sets"
            min="1"
            value={item.sets}
            onChange={(e) => changeExercise(index, "sets", e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Reps"
            min="1"
            value={item.reps}
            onChange={(e) => changeExercise(index, "reps", e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Weight (kg)"
            min="0"
            step="0.5"
            value={item.weight}
            onChange={(e) => changeExercise(index, "weight", e.target.value)}
          />
          <button type="button" onClick={() => removeExerciseRow(index)}>
            Remove
          </button>
        </div>
      ))}

      <button type="button" onClick={addExerciseRow}>
        + Add another exercise
      </button>

      <textarea
        placeholder="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />

      {error && <p className="error">{error}</p>}

      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : isEditing ? "Save changes" : "Save workout"}
      </button>

      {onCancel && (
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}

export default WorkoutForm;