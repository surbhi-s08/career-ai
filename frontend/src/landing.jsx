
import React from "react";
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="landing-page">
      <nav className="landing-navbar">
        <h2>CareerCompass</h2>

        <div>
          <Link to="/login" className="nav-login">Login</Link>
          <Link to="/register" className="nav-register">Get Started</Link>
        </div>
      </nav>

      <main className="landing-hero">
        <div className="hero-content">
          <p className="hero-tag">YOUR AI-POWERED CAREER GUIDE</p>

          <h1>
            Discover Your Path.
            <br />
            Build Your Future.
          </h1>

          <p>
            Stop guessing about your career. Identify your skill gaps,
            explore your potential, and get a personalised AI-powered
            roadmap to achieve your dream career.
          </p>

          <Link to="/register" className="hero-button">
            Start Your Journey →
          </Link>
        </div>

        <div className="hero-features">
          <div className="feature-card">
            <span>🎯</span>
            <h3>Career Guidance</h3>
            <p>Discover a career path that matches your goals.</p>
          </div>

          <div className="feature-card">
            <span>📊</span>
            <h3>Skill Gap Analysis</h3>
            <p>Understand which skills you need to improve.</p>
          </div>

          <div className="feature-card">
            <span>🤖</span>
            <h3>AI Roadmaps</h3>
            <p>Get a personalised learning plan powered by AI.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
