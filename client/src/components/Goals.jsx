import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";

function Goals({ workouts, onAuthError }) {
  const { token } = useAuth();
  const [goals, setGoals] = useState([]);
  const [exercise, setExercise] = useState("");
  const [target, setTarget] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadGoals = async () => {
      try {
        const data = await apiRequest("/api/goals", { token });
        setGoals(data);
      } catch (err) {
        if (!onAuthError(err)) setError(err.message);
      }
    };
    loadGoals();
  }, []);

  // best weight ever logged for each exercise
  const bestLifts = useMemo(() => {
    const best = {};
    workouts.forEach((workout) => {
      workout.exercises.forEach((item) => {
        const key = item.name.trim().toLowerCase();
        best[key] = Math.max(best[key] || 0, item.weight);
      });
    });
    return best;
  }, [workouts]);

  // exercise names the user already logged, used as suggestions
  const suggestions = useMemo(() => {
    const names = new Map();
    workouts.forEach((workout) => {
      workout.exercises.forEach((item) => {
        const key = item.name.trim().toLowerCase();
        if (!names.has(key)) names.set(key, item.name.trim());
      });
    });
    return [...names.values()];
  }, [workouts]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const saved = await apiRequest("/api/goals", {
        method: "POST",
        body: { exercise: exercise.trim(), targetWeight: Number(target) },
        token,
      });
      setGoals([saved, ...goals]);
      setExercise("");
      setTarget("");
    } catch (err) {
      if (!onAuthError(err)) setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteGoal = async (id) => {
    if (!window.confirm("Delete this goal?")) return;

    try {
      await apiRequest(`/api/goals/${id}`, { method: "DELETE", token });
      setGoals(goals.filter((goal) => goal._id !== id));
    } catch (err) {
      if (!onAuthError(err)) setError(err.message);
    }
  };

  return (
    <div className="goals">
      <h2>Your goals</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Exercise (e.g. Bench press)"
          list="exercise-suggestions"
          value={exercise}
          onChange={(e) => setExercise(e.target.value)}
          required
        />
        <datalist id="exercise-suggestions">
          {suggestions.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>

        <input
          type="number"
          placeholder="Target weight (kg)"
          min="1"
          step="0.5"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          required
        />

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Set goal"}
        </button>
      </form>

      {goals.length === 0 && <p>No goals yet. Set your first one above.</p>}

      {goals.map((goal) => {
        const current = bestLifts[goal.exercise.trim().toLowerCase()] || 0;
        const reached = current >= goal.targetWeight;

        return (
          <div className="goal-card" key={goal._id}>
            <h3>{goal.exercise}</h3>
            <p>
              Best so far: {current} kg / Target: {goal.targetWeight} kg
            </p>
            <progress
              value={Math.min(current, goal.targetWeight)}
              max={goal.targetWeight}
            />
            <p>
              {reached
                ? "Goal reached! Time to set a new one."
                : `${(goal.targetWeight - current).toFixed(1).replace(/\.0$/, "")} kg to go`}
            </p>
            <button onClick={() => deleteGoal(goal._id)}>Delete</button>
          </div>
        );
      })}
    </div>
  );
}

export default Goals;