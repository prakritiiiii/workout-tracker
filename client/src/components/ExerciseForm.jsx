import { useState } from "react";
import {
  muscleGroups,
  equipmentList,
  exerciseTypes,
  capitalize,
} from "../lib/exerciseOptions";

function ExerciseForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    muscleGroup: initial?.muscleGroup || "chest",
    equipment: initial?.equipment || "barbell",
    type: initial?.type || "weight_reps",
    instructions: initial?.instructions || "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      await onSubmit({
        ...form,
        name: form.name.trim(),
        instructions: form.instructions.trim(),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        name="name"
        placeholder="Exercise name"
        maxLength={60}
        value={form.name}
        onChange={handleChange}
        required
      />

      <select name="muscleGroup" value={form.muscleGroup} onChange={handleChange}>
        {muscleGroups.map((group) => (
          <option key={group} value={group}>
            {capitalize(group)}
          </option>
        ))}
      </select>

      <select name="equipment" value={form.equipment} onChange={handleChange}>
        {equipmentList.map((item) => (
          <option key={item} value={item}>
            {capitalize(item)}
          </option>
        ))}
      </select>

      <select name="type" value={form.type} onChange={handleChange}>
        {exerciseTypes.map((type) => (
          <option key={type.value} value={type.value}>
            Log as: {type.label}
          </option>
        ))}
      </select>

      <textarea
        name="instructions"
        placeholder="How to do it (optional)"
        maxLength={1000}
        value={form.instructions}
        onChange={handleChange}
      />

      {error && <p className="error">{error}</p>}

      <div className="modal-actions">
        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save exercise"}
        </button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default ExerciseForm;