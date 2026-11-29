# Career AI – Your Personal AI Career Guide 🚀

An AI-powered career development platform that helps students make smarter career decisions through personalized career roadmaps, skill-gap analysis, and actionable learning recommendations.

Built for students who want to understand their career goals, identify the skills they need, and plan their learning journey.

## ✨ Features

- **Personalized Career Roadmaps:** Generate career roadmaps based on your education, career goal, current skills, interests, and daily study hours.
- **AI-Powered Recommendations:** Get personalized suggestions using Google's Gemini AI.
- **Skill Gap Analysis:** Identify the skills you already have and the skills you need to develop.
- **Learning Roadmap:** Get a structured weekly learning plan.
- **Career Guidance:** Discover strengths and recommendations aligned with your career goal.

## 🤖 AI Integration

Career AI uses the Google Gemini API to analyze student profiles and generate personalized career guidance.

The AI generates:
- Student strengths
- Required skills
- Skill gaps
- Personalized recommendations
- Weekly learning roadmaps

Each roadmap is generated using the student's submitted information rather than fixed sample responses.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Frontend development |
| Node.js | Backend runtime |
| Express.js | Backend API |
| Google Gemini API | AI-powered career guidance |
| CSS | User interface styling |

## ⚙️ Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/surbhi-s08/career-ai.git
cd career-ai
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Replace `your_gemini_api_key` with your own Gemini API key.

Start the backend:

```bash
npm start
```

Backend runs at:

`http://localhost:5000`

Health check:

`http://localhost:5000/api/health`

### 3. Set Up the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL shown in your terminal, usually:

`http://localhost:5173`

## 🔐 Environment Variables

The Gemini API key is stored in `backend/.env` and accessed through environment variables.

**Important:** Never upload your `.env` file or expose your API key publicly.

## 📸 Screenshots

Screenshots of the application are added in drive .
https://drive.google.com/drive/folders/1f9AFw7g-pnWr7Eh_iMDYD649mVpEWJXW?usp=drive_link

## 🎥 Demo Video

Demo video link: https://drive.google.com/drive/folders/1f9AFw7g-pnWr7Eh_iMDYD649mVpEWJXW?usp=sharing

## 🔗 Project Links

- **GitHub Repository:** https://github.com/surbhi-s08/career-ai

## 🚀 Future Scope

- Career path exploration
- Project recommendations based on skill gaps
- Progress tracking
- Internship and opportunity recommendations

## 👩‍💻 Built With

Developed as an AI-powered career development platform for students, with the goal of making career planning more personalized, accessible, and actionable.
