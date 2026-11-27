
import React, { useState } from "react";

const initialSkills = ["Python", "SQL", "Communication"];

export default function App() {
  const [education, setEducation] = useState("2nd Year");
  const [goal, setGoal] = useState("");
  const [skills, setSkills] = useState(initialSkills.join(", "));
  const [interests, setInterests] = useState("");
  const [studyHours, setStudyHours] = useState("2");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function createRoadmap(event) {
    event.preventDefault();

    const profile = {
      education,
      careerGoal: goal,
      skills: skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      interests: interests
        .split(",")
        .map((interest) => interest.trim())
        .filter(Boolean),
      studyHours: Number(studyHours)
    };

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("http://localhost:5000/api/roadmap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(profile)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      setResult(data);
    } catch (error) {
      setResult({
        error:
          error.message ||
          "Backend not connected. Start the backend and try again."
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <nav className="nav">
        <div className="brand">
          <span className="brand-mark">✦</span> CareerCompass
        </div>
        <span className="nav-label">AI CAREER JOURNEY</span>
      </nav>

      <section className="hero">
        <p className="eyebrow">YOUR FUTURE, WITH A PLAN</p>

        <h1>
          Turn career confusion
          <br />
          <span>into clarity.</span>
        </h1>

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
          <p className="eyebrow">CAREER PROFILE</p>
          <h2>Build your career journey</h2>
          <p className="muted">
            Tell us about yourself to get a personalized roadmap.
          </p>
        </div>

        <form onSubmit={createRoadmap}>
          <label htmlFor="education">Education / Year</label>
          <select
            id="education"
            value={education}
            onChange={(event) => setEducation(event.target.value)}
          >
            <option>1st Year</option>
            <option>2nd Year</option>
            <option>3rd Year</option>
            <option>4th Year</option>
            <option>Graduate</option>
          </select>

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
            value={skills}
            onChange={(event) => setSkills(event.target.value)}
            placeholder="Python, SQL, communication"
          />

          <label htmlFor="interests">Interests (comma separated)</label>
          <input
            id="interests"
            value={interests}
            onChange={(event) => setInterests(event.target.value)}
            placeholder="e.g. AI, problem solving, data"
          />

          <label htmlFor="hours">Daily study hours</label>
          <select
            id="hours"
            value={studyHours}
            onChange={(event) => setStudyHours(event.target.value)}
          >
            <option value="1">1 hour</option>
            <option value="2">2 hours</option>
            <option value="3">3 hours</option>
            <option value="4">4+ hours</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading ? "Creating roadmap..." : "Create my roadmap"}
            <span> →</span>
          </button>

          {result && (
            <section className="result" role="status">
              {result.error ? (
                <p>{result.error}</p>
              ) : (
                <>
                  <p className="eyebrow">YOUR CAREER ROADMAP</p>
                  <h2>{result.careerGoal}</h2>

                  <p>Education: {result.education}</p>
                  <p>Daily study hours: {result.studyHours}</p>

                  <h3>Your strengths</h3>
                  <ul>
                    {result.strengths?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>

                  <h3>Required skills</h3>
                  <ul>
                    {result.requiredSkills?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>

                  <h3>Skill gaps</h3>
                  <ul>
                    {result.skillGaps?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>

                  <h3>Recommended next steps</h3>
                  <ul>
                    {result.recommendations?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>

                  <h3>4-week roadmap</h3>
                  {result.weeklyRoadmap?.map((week) => (
                    <article className="card" key={week.week}>
                      <h4>
                        Week {week.week}: {week.topic}
                      </h4>
                      <p>{week.task}</p>
                    </article>
                  ))}

                  {result.isMock && (
                    <p className="muted">
                      This is a sample roadmap for testing. AI personalization
                      will be connected later.
                    </p>
                  )}
                </>
              )}
            </section>
          )}
        </form>
      </section>

      <footer>Built for students taking their next step.</footer>
    </main>
  );
}
