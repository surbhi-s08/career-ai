import React, { useState } from "react";

const initialSkills = ["Python", "SQL", "Communication"];

export default function App() {
  const [goal, setGoal] = useState("");
  const [skills, setSkills] = useState(initialSkills);
  const [result, setResult] = useState("");

  async function createRoadmap(event) {
    event.preventDefault();
    setResult("Connecting to starter backend...");

    try {
      const response = await fetch("http://localhost:5000/api/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ careerGoal: goal, skills })
      });
      const data = await response.json();
      setResult(data.message || "Response received.");
    } catch {
      setResult("Backend not connected. Start the backend and try again.");
    }
  }

  return (
    <main className="page">
      <nav className="nav">
        <div className="brand"><span className="brand-mark">✦</span> CareerCompass</div>
        <span className="nav-label">AI CAREER JOURNEY</span>
      </nav>

      <section className="hero">
        <p className="eyebrow">YOUR FUTURE, WITH A PLAN</p>
        <h1>Turn career confusion<br /><span>into clarity.</span></h1>
        <p className="intro">
          Understand your strengths, discover the skills you need, and take
          your next step with confidence.
        </p>
      </section>

      <section className="cards">
        <article className="card">
          <div className="number">01</div>
          <h2>Where am I now?</h2>
          <p>Map your current skills and identify your strengths.</p>
          <div className="tag">Skill assessment</div>
        </article>
        <article className="card">
          <div className="number">02</div>
          <h2>What do I need?</h2>
          <p>Find the gap between your skills and your career goal.</p>
          <div className="tag">Skill gap analysis</div>
        </article>
        <article className="card">
          <div className="number">03</div>
          <h2>What comes next?</h2>
          <p>Build a practical roadmap with clear next steps.</p>
          <div className="tag">Personal roadmap</div>
        </article>
      </section>

      <section className="planner">
        <div>
          <p className="eyebrow">QUICK START</p>
          <h2>Start with your career goal</h2>
          <p className="muted">This is starter UI. Adapt it to tomorrow's exact requirements.</p>
        </div>
        <form onSubmit={createRoadmap}>
          <label htmlFor="goal">Desired career</label>
          <input
            id="goal"
            value={goal}
            onChange={(event) => setGoal(event.target.value)}
            placeholder="e.g. Data Scientist"
            required
          />
          <label htmlFor="skills">Current skills (comma separated)</label>
          <input
            id="skills"
            value={skills.join(", ")}
            onChange={(event) => setSkills(event.target.value.split(",").map(s => s.trim()).filter(Boolean))}
            placeholder="Python, SQL, communication"
          />
          <button type="submit">Create starter roadmap <span>→</span></button>
          {result && <p className="result" role="status">{result}</p>}
        </form>
      </section>
      <footer>Built for students taking their next step.</footer>
    </main>
  );
}
