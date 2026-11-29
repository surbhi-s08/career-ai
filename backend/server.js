
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Gemini AI setup
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Career AI backend is running"
  });
});

// AI-powered career roadmap
app.post("/api/roadmap", async (req, res) => {
  try {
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

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        message: "Gemini API key is missing."
      });
    }

    const studentProfile = {
      education: education || "Not specified",
      careerGoal,
      skills: Array.isArray(skills) ? skills : [],
      interests: Array.isArray(interests) ? interests : [],
      studyHours: Number(studyHours) || 2
    };

    const prompt = `
You are an AI career mentor for college students.

Analyse the following student profile and create a
personalised career development roadmap.

Student Profile:
${JSON.stringify(studentProfile, null, 2)}

Return ONLY valid JSON with this exact structure:

{
  "strengths": ["string"],
  "requiredSkills": ["string"],
  "skillGaps": ["string"],
  "recommendations": ["string"],
  "weeklyRoadmap": [
    {
      "week": 1,
      "topic": "string",
      "task": "string"
    }
  ]
}

Instructions:
- Personalise the analysis using the student's current skills,
  interests, education and career goal.
- Identify skills the student already has.
- Identify important skills they still need to learn.
- Give practical and realistic recommendations.
- Create a 4-week roadmap.
- Each week must have a clear topic and actionable task.
- Keep the language simple and student-friendly.
- Do not claim the student has skills they did not mention.
- Do not invent certificates or job opportunities.
- Return JSON only, without Markdown.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const aiResult = JSON.parse(response.text);

    const roadmap = {
      careerGoal,
      education: education || "Not specified",
      studyHours: Number(studyHours) || 2,

      strengths: aiResult.strengths || [],
      requiredSkills: aiResult.requiredSkills || [],
      skillGaps: aiResult.skillGaps || [],
      recommendations: aiResult.recommendations || [],
      weeklyRoadmap: aiResult.weeklyRoadmap || [],

      isMock: false
    };

    res.json(roadmap);

  } catch (error) {
    console.error("Career AI Error:", error.message);

    res.status(500).json({
      message: "Unable to generate your roadmap right now. Please try again."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
