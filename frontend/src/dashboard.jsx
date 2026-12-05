
import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchHistory = async () => {
      try {
        const response = await fetch(
          "https://career-ai-backend-txjt.onrender.com/api/career-history",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load career history");
        }

        setHistory(data.history || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [token, navigate]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1>CareerCompass</h1>
          <p>Your personal career development space</p>
        </div>

        <button onClick={handleLogout}>Logout</button>
      </header>

      <section className="welcome-section">
        <h2>Welcome, {user?.name || "Student"}! 👋</h2>
        <p>Let's take the next step towards your dream career.</p>
      </section>

      <section className="dashboard-card">
        <h2>Build Your Career Roadmap</h2>
        <p>
          Assess your skills, discover skill gaps, and get an AI-powered
          learning roadmap.
        </p>
        <Link to="/career-profile" className="dashboard-link">
          Create My Roadmap
        </Link>
      </section>

      <section className="dashboard-card">
        <h2>Your Previous Roadmaps</h2>

        {loading && <p>Loading your career history...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && history.length === 0 && (
          <p>You haven't generated any roadmaps yet.</p>
        )}

        {history.map((item) => (
          <div className="history-item" key={item.id}>
            <h3>{item.career_goal}</h3>
            <p>Education: {item.education}</p>
            <p>Study Hours: {item.study_hours} hours/day</p>
            <p>
              Created: {new Date(item.created_at).toLocaleDateString()}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}

