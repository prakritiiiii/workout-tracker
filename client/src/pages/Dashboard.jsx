import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import WorkoutForm from "../components/WorkoutForm";

const sortByDate = (list) =>
  [...list].sort((a, b) => new Date(b.date) - new Date(a.date));

function Dashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [workouts, setWorkouts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleSessionError = (err) => {
    if (err.message.includes("log in again") || err.message === "Not logged in") {
      logout();
      navigate("/login");
      return true;
    }
    return false;
  };

  useEffect(() => {
    const loadWorkouts = async () => {
      try {
        const data = await apiRequest("/api/workouts", { token });
        setWorkouts(data);
      } catch (err) {
        if (!handleSessionError(err)) setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadWorkouts();
  }, []);

  const addWorkout = async (workoutData) => {
    try {
      const saved = await apiRequest("/api/workouts", {
        method: "POST",
        body: workoutData,
        token,
      });
      setWorkouts(sortByDate([saved, ...workouts]));
    } catch (err) {
      handleSessionError(err);
      throw err;
    }
  };

  const updateWorkout = async (id, workoutData) => {
    try {
      const saved = await apiRequest(`/api/workouts/${id}`, {
        method: "PUT",
        body: workoutData,
        token,
      });
      setWorkouts(
        sortByDate(workouts.map((workout) => (workout._id === id ? saved : workout)))
      );
      setEditingId(null);
    } catch (err) {
      handleSessionError(err);
      throw err;
    }
  };

  const deleteWorkout = async (id) => {
    if (!window.confirm("Delete this workout?")) return;

    try {
      await apiRequest(`/api/workouts/${id}`, { method: "DELETE", token });
      setWorkouts(workouts.filter((workout) => workout._id !== id));
    } catch (err) {
      if (!handleSessionError(err)) setError(err.message);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="page">
      <h1>Dashboard</h1>
      <p>Welcome, {user?.name}!</p>
      <button onClick={handleLogout}>Logout</button>

      <WorkoutForm onSubmit={addWorkout} />

      <h2>Your workouts</h2>
      {error && <p className="error">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && workouts.length === 0 && (
        <p>No workouts yet. Add your first one above.</p>
      )}

      {workouts.map((workout) =>
        editingId === workout._id ? (
          <div className="workout-card" key={workout._id}>
            <WorkoutForm
              initialWorkout={workout}
              onSubmit={(data) => updateWorkout(workout._id, data)}
              onCancel={() => setEditingId(null)}
            />
          </div>
        ) : (
          <div className="workout-card" key={workout._id}>
            <h3>{workout.title}</h3>
            <p className="date">
              {new Date(workout.date).toLocaleDateString(undefined, {
                timeZone: "UTC",
              })}
            </p>
            <ul>
              {workout.exercises.map((exercise, index) => (
                <li key={index}>
                  {exercise.name}: {exercise.sets} x {exercise.reps}
                  {exercise.weight > 0 && ` at ${exercise.weight} kg`}
                </li>
              ))}
            </ul>
            {workout.notes && <p>Notes: {workout.notes}</p>}
            <button onClick={() => setEditingId(workout._id)}>Edit</button>
            <button onClick={() => deleteWorkout(workout._id)}>Delete</button>
          </div>
        )
      )}
    </div>
  );
}

export default Dashboard;