
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Career AI backend is running"
  });
});

// Mock career roadmap
app.post("/api/roadmap", (req, res) => {
  const {
    education,
    careerGoal,
    skills,
    interests,
    studyHours
  } = req.body || {};

  if (!careerGoal || !careerGoal.trim()) {
    return res.status(400).json({
      message: "Please enter your career goal."
    });
  }

  const studentSkills = Array.isArray(skills) ? skills : [];
  const studentInterests = Array.isArray(interests)
    ? interests
    : [];

  const roadmap = {
    careerGoal,
    education: education || "Not specified",
    currentSkills: studentSkills,
    interests: studentInterests,
    studyHours: studyHours || 2,

    strengths: studentSkills.length
      ? studentSkills
      : ["Ready to learn new skills"],

    requiredSkills: [
      "Programming fundamentals",
      "Problem solving",
      "Career-related projects"
    ],

    skillGaps: [
      "Advanced practical knowledge",
      "Real-world project experience"
    ],

    recommendations: [
      "Strengthen your programming basics",
      "Practise problem-solving regularly",
      "Build a beginner-level project"
    ],

    weeklyRoadmap: [
      {
        week: 1,
        topic: "Strengthen fundamentals",
        task: "Revise the basics related to your career goal."
      },
      {
        week: 2,
        topic: "Practise skills",
        task: "Solve practice problems and follow tutorials."
      },
      {
        week: 3,
        topic: "Build a project",
        task: "Create a small project using your current skills."
      },
      {
        week: 4,
        topic: "Review and improve",
        task: "Review your project and identify what to learn next."
      }
    ],

    isMock: true
  };

  res.json(roadmap);
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
