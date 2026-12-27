const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const authRoutes = require("./routes/authRoutes");
const workoutRoutes = require("./routes/workoutRoutes");
const goalRoutes = require("./routes/goalRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const exerciseRoutes = require("./routes/exerciseRoutes");

const app = express();

// Render sits in front of the server, so trust its forwarded address
app.set("trust proxy", 1);

// only these websites may talk to the API
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173,https://liftmetricss.vercel.app,https://your-dev-preview.vercel.app")
  .split(",")
  .map((url) => url.trim());

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // tools like Thunder Client send no origin, so let them through
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      callback(null, false);
    },
  })
);
app.use(express.json({ limit: "100kb" }));

// slows down password guessing on signup and login
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skip: () => process.env.NODE_ENV === "test",
  message: { message: "Too many attempts, please try again in a few minutes" },
});

app.get("/", (req, res) => {
  res.send("Workout Tracker API is running");
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/exercises", exerciseRoutes);

module.exports = app;