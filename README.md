# Career AI Hackathon Starter

A simple starter for a career-guidance platform. Built with React + Vite and Node.js + Express.

## Requirements
- Node.js (LTS recommended)
- Git

## Run locally

### 1. Backend
```bash
cd backend
npm install
npm run dev
```
Backend runs at http://localhost:5000  
Health check: http://localhost:5000/api/health

### 2. Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually http://localhost:5173).

## GitHub
Create an empty GitHub repository, then from this folder:
```bash
git init
git add .
git commit -m "Initial hackathon starter"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```
Replace the remote URL with your repository URL.

## Tomorrow's quick workflow
1. Read the final problem statement carefully.
2. Update the README with the exact requirements.
3. Implement the smallest working solution first.
4. Commit after each working milestone.
5. Test both frontend and backend.
6. Push and verify the GitHub repository before submission.

## Notes
- The AI endpoint is a placeholder. Add an API key only through `backend/.env`.
- Never commit `.env` or API keys.
- Do not claim AI features work until the actual integration is implemented and tested.
