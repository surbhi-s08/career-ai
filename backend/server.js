import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Career AI backend is running" });
});

// Placeholder route: connect real assessment / career logic after the
// final problem statement is revealed.
app.post("/api/roadmap", (req, res) => {
  const { careerGoal, skills } = req.body || {};

  if (!careerGoal) {
    return res.status(400).json({ message: "careerGoal is required" });
  }

  res.json({
    message: "Starter response only. Implement the required logic here.",
    careerGoal,
    skills: skills || []
  });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
