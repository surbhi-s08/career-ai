import authMiddleware from "./authMiddleware.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "./db.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});


function parseGeminiJson(text) {
  const cleaned = String(text || "")
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const start = cleaned.indexOf("{");

  if (start === -1) {
    throw new Error("Gemini did not return valid JSON.");
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < cleaned.length; i++) {
    const char = cleaned[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
    } else if (char === "{") {
      depth++;
    } else if (char === "}") {
      depth--;

      if (depth === 0) {
        return JSON.parse(cleaned.slice(start, i + 1));
      }
    }
  }

  throw new Error("Gemini returned incomplete JSON.");
}


// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Career AI backend is running"
  });
});


 // AI career requirements based on selected career
app.post(
  "/api/career-requirements",
  authMiddleware,
  async (req, res) => {
    try {
      const { careerGoal } = req.body || {};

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

      const prompt = `
You are an expert career guidance AI.

Generate realistic career skill requirements for:
Career: ${careerGoal.trim()}

The user is a college student preparing for this career.

Return ONLY valid JSON with this structure:

{
  "careerGoal": "${careerGoal.trim()}",
  "requirements": [
    {
      "skill": "Python",
      "category": "Programming",
      "expectedLevel": "Intermediate",
      "importance": "Essential",
      "description": "Use Python for data analysis and automation."
    }
  ]
}

Instructions:
1. Provide 8 to 12 relevant skills.
2. Include technical skills and practical skills.
3. Include important foundational skills for this career.
4. Use expected levels: Beginner, Intermediate, or Advanced.
5. Use importance: Essential or Recommended.
6. Keep descriptions short and student-friendly.
7. Avoid unrelated skills.
8. Do not claim these are official requirements of every employer.
9. Return valid JSON only.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

const aiResult = parseGeminiJson(response.text);
      if (
        !Array.isArray(aiResult.requirements) ||
        aiResult.requirements.length === 0
      ) {
        throw new Error("No career requirements returned.");
      }

      res.json({
        careerGoal: careerGoal.trim(),
        requirements: aiResult.requirements,
        isMock: false
      });

    } catch (error) {
      console.error(
        "Career Requirements Error:",
        error.message
      );

      res.status(500).json({
        message:
          "Unable to load career requirements. Please try again."
      });
    }
  }
);


// AI-powered career roadmap
app.post("/api/roadmap", authMiddleware, async (req, res) => {  try {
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

    // Support both old skill strings and new skill objects
    const studentSkills = Array.isArray(skills)
      ? skills
          .map((skill) => {
            if (typeof skill === "string") {
              return {
                name: skill.trim(),
                level: "Not specified"
              };
            }

            if (skill && typeof skill.name === "string") {
              return {
                name: skill.name.trim(),
                level: skill.level || "Not specified"
              };
            }

            return null;
          })
          .filter((skill) => skill && skill.name)
      : [];

    const studentProfile = {
      education: education || "Not specified",
      careerGoal,
      skills: studentSkills,
      interests: Array.isArray(interests) ? interests : [],
      studyHours: Number(studyHours) || 2
    };

    const prompt = `
You are an expert AI career mentor for college students.

Analyse this student's profile and create a personalised
career development plan.

STUDENT PROFILE:
${JSON.stringify(studentProfile, null, 2)}

Return ONLY valid JSON with this exact structure:

{
  "strengths": ["string"],
  "requiredSkills": ["string"],
  "skillGaps": ["string"],
  "skillAnalysis": [
    {
      "skill": "string",
      "currentLevel": "string",
      "expectedLevel": "string",
      "status": "string",
      "recommendation": "string"
    }
  ],
  "recommendations": ["string"],
  "weeklyRoadmap": [
    {
      "week": 1,
      "topic": "string",
      "task": "string"
    }
  ]
}

IMPORTANT INSTRUCTIONS:

1. Analyse the student's existing skills and their
   self-reported proficiency levels.

2. Compare current skill levels with the levels
   generally required for the selected career.

3. Identify strong skills, skills needing improvement,
   and important missing skills.

4. In skillAnalysis, include:
   - skill name
   - current level
   - expected level
   - status (Strong, Needs Improvement, or Missing)
   - practical improvement recommendation

5. Do not assume that a student is advanced just
   because they have mentioned a skill.

6. Personalise recommendations using education,
   interests, career goal and study hours.

7. Create a realistic 4-week learning roadmap.
   Every week must have a topic and actionable task.

8. Use simple, student-friendly language.

9. Do not invent certificates, job offers or achievements.

10. Return JSON only. Do not include Markdown.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

const aiResult = parseGeminiJson(response.text);const roadmap = {
  careerGoal,
  education: education || "Not specified",
  studyHours: Number(studyHours) || 2,

  strengths: aiResult.strengths || [],
  requiredSkills: aiResult.requiredSkills || [],
  skillGaps: aiResult.skillGaps || [],
  skillAnalysis: aiResult.skillAnalysis || [],
  recommendations: aiResult.recommendations || [],
  weeklyRoadmap: aiResult.weeklyRoadmap || [],

  isMock: false
};

// Save roadmap in student's career history
await pool.execute(
  `INSERT INTO career_history
   (user_id, career_goal, education, study_hours, profile_data, roadmap_data)
   VALUES (?, ?, ?, ?, ?, ?)`,
  [
    req.user.userId,
    careerGoal,
    education || "Not specified",
    Number(studyHours) || 2,
    JSON.stringify(studentProfile),
    JSON.stringify(roadmap)
  ]
);

res.json(roadmap);

  } catch (error) {
    console.error("Career AI Error:", error.message);

    res.status(500).json({
      message: "Unable to generate your roadmap right now. Please try again."
    });
  }
});


// AI Project Recommendations
app.post("/api/project-recommendations", authMiddleware, async (req, res) => {
  try {
    const {
      careerGoal,
      education,
      skills,
      interests,
      skillGaps,
      studyHours
    } = req.body;

    const prompt = `
You are an expert career mentor.

Suggest exactly 4 practical projects for this student.

Career Goal: ${careerGoal}
Education: ${education}
Skills: ${JSON.stringify(skills)}
Interests: ${interests}
Skill Gaps: ${JSON.stringify(skillGaps)}
Daily Study Hours: ${studyHours}

Return ONLY valid JSON in this format:
{
  "projects": [
    {
      "title": "Project title",
      "difficulty": "Beginner",
      "description": "Project description",
      "skillsRequired": ["HTML", "CSS"],
      "skillsDeveloped": ["JavaScript"],
      "estimatedDuration": "2 weeks",
      "portfolioValue": "How this project helps the portfolio"
    }
  ]
}

Do not include markdown or text outside JSON.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: prompt
    });

    const aiResult = parseGeminiJson(response.text);

    res.json({
      careerGoal,
      projects: aiResult.projects || [],
      isMock: false
    });

  } catch (error) {
    console.error("Project Recommendations Error:", error);
    res.status(500).json({
      message: "Unable to generate project recommendations.",
      error: error.message
    });
  }
});


// MySQL connection test
app.get("/api/db-test", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS connected");

    res.json({
      status: "success",
      message: "MySQL database connected successfully!",
      result: rows
    });
  } catch (error) {
    console.error("Database Error:", error.message);

    res.status(500).json({
      status: "error",
      message: "MySQL connection failed."
    });
  }
});
// Student registration
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters."
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "Authentication configuration is missing."
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        message: "Please enter a valid name and email."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const [result] = await pool.execute(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [cleanName, cleanEmail, hashedPassword]
    );

    const token = jwt.sign(
      {
        userId: result.insertId,
        email: cleanEmail
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Account created successfully!",
      token,
      user: {
        id: result.insertId,
        name: cleanName,
        email: cleanEmail
      }
    });

  } catch (error) {
    console.error("Registration Error:", error.message);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    res.status(500).json({
      message: "Unable to create account right now."
    });
  }
});

// Student login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "Authentication configuration is missing."
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const [users] = await pool.execute(
      "SELECT * FROM users WHERE email = ?",
      [cleanEmail]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const user = users[0];

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Login Error:", error.message);

    res.status(500).json({
      message: "Unable to login right now."
    });
  }
});

// Protected student profile
app.get("/api/auth/profile", authMiddleware, async (req, res) => {
  try {
    const [users] = await pool.execute(
      "SELECT id, name, email, created_at FROM users WHERE id = ?",
      [req.user.userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        message: "Student not found."
      });
    }

    res.json({
      message: "Profile fetched successfully!",
      user: users[0]
    });

  } catch (error) {
    console.error("Profile Error:", error.message);

    res.status(500).json({
      message: "Unable to fetch profile."
    });
  }
});

// Get student's career history
app.get("/api/career-history", authMiddleware, async (req, res) => {
  try {
    const [history] = await pool.execute(
      `SELECT id, career_goal, education, study_hours,
              profile_data, roadmap_data, created_at
       FROM career_history
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [req.user.userId]
    );

    res.json({
      message: "Career history fetched successfully!",
      history
    });

  } catch (error) {
    console.error("Career History Error:", error.message);

    res.status(500).json({
      message: "Unable to fetch career history."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});