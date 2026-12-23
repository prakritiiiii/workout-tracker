import { useMemo } from "react";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const dayNumber = (year, month, date) =>
  Math.round(Date.UTC(year, month, date) / MS_PER_DAY);

// how many whole days ago a "YYYY-MM-DD" day was
const daysSince = (dayString) => {
  const [year, month, date] = dayString.split("-").map(Number);
  const now = new Date();
  const today = dayNumber(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, today - dayNumber(year, month - 1, date));
};

// one entry per exercise, with its best weight on each day it was trained
function buildHistory(workouts) {
  const byExercise = new Map();

  workouts.forEach((workout) => {
    const day = workout.date.slice(0, 10);
    workout.exercises.forEach((item) => {
      const key = item.name.trim().toLowerCase();
      if (!byExercise.has(key)) {
        byExercise.set(key, { key, name: item.name.trim(), days: new Map() });
      }
      const entry = byExercise.get(key);
      entry.days.set(day, Math.max(entry.days.get(day) || 0, item.weight));
    });
  });

  return [...byExercise.values()].map((entry) => ({
    key: entry.key,
    name: entry.name,
    sessions: [...entry.days.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([day, weight]) => ({ day, weight })),
  }));
}

function buildSuggestions(workouts, goals) {
  if (workouts.length === 0) {
    return ["Log your first workout to start getting suggestions."];
  }

  const tips = [];
  const mentioned = new Set();
  const history = buildHistory(workouts);

  // 1. been away for a while
  const daysSinceLast = Math.min(
    ...workouts.map((workout) => daysSince(workout.date.slice(0, 10)))
  );
  if (daysSinceLast >= 7) {
    tips.push(
      `It has been ${daysSinceLast} days since your last workout. Try to fit in a session this week.`
    );
  }

  // 2. goals
  goals.forEach((goal) => {
    const key = goal.exercise.trim().toLowerCase();
    const item = history.find((entry) => entry.key === key);

    if (!item) {
      tips.push(
        `You set a goal for ${goal.exercise}, but you have not logged it yet. Add it to your next workout.`
      );
      mentioned.add(key);
      return;
    }

    const best = Math.max(...item.sessions.map((session) => session.weight));
    if (best >= goal.targetWeight) return;

    const last = item.sessions[item.sessions.length - 1];
    const gap = Number((goal.targetWeight - best).toFixed(1));
    const lastDays = daysSince(last.day);

    let tip = `${item.name}: ${gap} kg left to reach your ${goal.targetWeight} kg goal.`;
    if (lastDays >= 7) {
      tip += ` You last trained it ${lastDays} days ago.`;
    } else {
      tip += ` Your last session topped out at ${last.weight} kg, so try a small weight increase or one more rep next time.`;
    }
    tips.push(tip);
    mentioned.add(key);
  });

  // 3. plateaus: no progress over the last 3 sessions
  history.forEach((item) => {
    if (mentioned.has(item.key) || item.sessions.length < 3) return;

    const [first, second, third] = item.sessions.slice(-3);
    if (first.weight > 0 && second.weight <= first.weight && third.weight <= first.weight) {
      tips.push(
        `${item.name} has stayed at ${first.weight} kg or less for 3 sessions. Try adding a rep or a small amount of weight.`
      );
      mentioned.add(item.key);
    }
  });

  // 4. exercises you have dropped
  history.forEach((item) => {
    if (mentioned.has(item.key)) return;

    const last = item.sessions[item.sessions.length - 1];
    const lastDays = daysSince(last.day);
    if (lastDays >= 14) {
      tips.push(`You have not done ${item.name} for ${lastDays} days.`);
    }
  });

  // 5. no goals yet
  if (goals.length === 0) {
    tips.push("Set a goal above to get tips that are aimed at your target.");
  }

  if (tips.length === 0) {
    tips.push("You are on track. Keep logging your workouts.");
  }

  return tips.slice(0, 5);
}

function Recommendations({ workouts, goals }) {
  const tips = useMemo(() => buildSuggestions(workouts, goals), [workouts, goals]);

  return (
    <div className="recommendations">
      <h2>Suggestions for you</h2>
      <ul>
        {tips.map((tip, index) => (
          <li key={index}>{tip}</li>
        ))}
      </ul>
      <p className="hint">General tips based on what you have logged.</p>
    </div>
  );
}

export default Recommendations;