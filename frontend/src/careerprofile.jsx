import React, { useState } from "react";
import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";

// Initial blank skills
const initialSkills = [
  { name: "", level: "" },
  { name: "", level: "" }
];

// Convert labels like currentLevel into Current Level
function formatLabel(value) {
  return String(value)
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^./, (char) => char.toUpperCase());
}

// Safely display strings, arrays and objects
function renderSafe(value) {
  if (value === null || value === undefined) {
    return null;
  }

  if (
    typeof value === "string" ||
    typeof value === "number"
  ) {
    return value;
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (Array.isArray(value)) {
    return (
      <ul>
        {value.map((item, index) => (
          <li key={index}>{renderSafe(item)}</li>
        ))}
      </ul>
    );
  }

  if (typeof value === "object") {
    return (
      <div className="result-card">
        {Object.entries(value).map(([key, val]) => (
          <p key={key}>
            <strong>{formatLabel(key)}:</strong>{" "}
            {renderSafe(val)}
          </p>
        ))}
      </div>
    );
  }

  return null;
}

// Convert skill level into number for graph
function getLevelValue(level) {
  const value = String(level || "").toLowerCase();

  if (value.includes("advanced")) return 3;
  if (value.includes("intermediate")) return 2;
  if (value.includes("beginner")) return 1;

  return 0;
}

// Get weekly roadmap from different possible API formats
function getWeeklyRoadmap(result) {
  if (!result) return [];

  if (Array.isArray(result.weeklyRoadmap)) {
    return result.weeklyRoadmap;
  }

  if (Array.isArray(result.weekly_roadmap)) {
    return result.weekly_roadmap;
  }

  if (Array.isArray(result.roadmap)) {
    return result.roadmap;
  }

  if (Array.isArray(result.weeks)) {
    return result.weeks;
  }

  return [];
}

// Get tasks from each week
function getWeekTasks(week) {
  if (!week) return [];

  let tasks =
    week.tasks ||
    week.task ||
    week.activities ||
    week.weeklyTasks ||
    week.weekly_tasks ||
    [];

  if (!Array.isArray(tasks)) {
    tasks = [tasks];
  }

  return tasks.filter(
    (task) => task !== null && task !== undefined && task !== ""
  );
}

// Get readable task text
function getTaskText(task) {
  if (typeof task === "string" || typeof task === "number") {
    return String(task);
  }

  if (!task || typeof task !== "object") {
    return "Roadmap task";
  }

  return (
    task.task ||
    task.title ||
    task.name ||
    task.description ||
    task.activity ||
    task.topic ||
    "Roadmap task"
  );
}

export default function CareerProfile() {
  
  const API_URL = import.meta.env.VITE_API_URL;
  const { token } = useAuth();
  const navigate = useNavigate();

  const [education, setEducation] = useState("2nd Year");
  const [goal, setGoal] = useState("");
  const [skills, setSkills] = useState(initialSkills);
  const [interests, setInterests] = useState("");
  const [studyHours, setStudyHours] = useState("2");

  const [result, setResult] = useState(null);
  const [projectRecommendations, setProjectRecommendations] = useState([]);
const [projectsLoading, setProjectsLoading] = useState(false);
const [projectsError, setProjectsError] = useState("");
  const [loading, setLoading] = useState(false);
  const [roadmapError, setRoadmapError] = useState("");

  const [requirements, setRequirements] = useState([]);
  const [requirementsLoading, setRequirementsLoading] =
    useState(false);
  const [requirementsError, setRequirementsError] = useState("");
  const [selectedRequirements, setSelectedRequirements] =
    useState([]);

  const [analysisVisible, setAnalysisVisible] = useState(false);

  // Weekly roadmap task progress
  const [completedTaskIds, setCompletedTaskIds] = useState([]);

  // Add a blank skill row
  function addSkill() {
    setSkills((previous) => [
      ...previous,
      { name: "", level: "" }
    ]);
  }

  // Remove skill row
  function removeSkill(index) {
    setSkills((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  // Update skill name or level
  function updateSkill(index, field, value) {
    setSkills((previous) =>
      previous.map((skill, i) =>
        i === index
          ? { ...skill, [field]: value }
          : skill
      )
    );
  }

  // Load career requirements from Gemini
  async function loadCareerRequirements() {
    if (!goal.trim()) {
      setRequirementsError(
        "Please enter your career goal first."
      );
      return;
    }

    if (!token) {
      navigate("/login");
      return;
    }

    setRequirementsLoading(true);
    setRequirementsError("");
    setRequirements([]);
    setSelectedRequirements([]);
    setAnalysisVisible(false);

    try {
      const response = await fetch(
        `${API_URL}/api/career-requirements`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            careerGoal: goal
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            data.error ||
            "Could not load requirements."
        );
      }

      const requirementList = Array.isArray(data.requirements)
        ? data.requirements
        : [];

      setRequirements(requirementList);

      // Automatically select requirements matching entered skills
      const enteredSkillNames = skills
        .filter((skill) => skill.name.trim())
        .map((skill) => skill.name.trim().toLowerCase());

      const matchingRequirements = requirementList
        .filter((item) =>
          enteredSkillNames.includes(
            String(item.skill || "").trim().toLowerCase()
          )
        )
        .map((item) => item.skill);

      setSelectedRequirements(matchingRequirements);
    } catch (error) {
      setRequirementsError(
        error.message ||
          "Something went wrong while loading requirements."
      );
    } finally {
      setRequirementsLoading(false);
    }
  }

  // Toggle requirement checklist
  function toggleRequirement(skillName) {
    setSelectedRequirements((previous) => {
      if (previous.includes(skillName)) {
        return previous.filter((name) => name !== skillName);
      }

      return [...previous, skillName];
    });
  }

  // Analyze selected skills
  function analyzeSkills() {
    if (requirements.length === 0) {
      setRequirementsError(
        "Please load career requirements first."
      );
      return;
    }

    setAnalysisVisible(true);
    setRequirementsError("");
  }

  // Selected known skills
  const knownSkills = requirements.filter((item) =>
    selectedRequirements.includes(item.skill)
  );

  // Missing skills
  const missingSkills = requirements.filter(
    (item) => !selectedRequirements.includes(item.skill)
  );

  // Skill match percentage
  const matchPercentage =
    requirements.length > 0
      ? Math.round(
          (knownSkills.length / requirements.length) * 100
        )
      : 0;

  // Generate personalized roadmap
  async function createRoadmap() {
    if (!goal.trim()) {
      setRoadmapError("Please enter your career goal.");
      return;
    }

    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    setRoadmapError("");
    setResult(null);
    setCompletedTaskIds([]);

    try {
      // Keep only skills with a name
      const enteredSkills = skills
        .filter((skill) => skill.name.trim())
        .map((skill) => ({
          name: skill.name.trim(),
          level: skill.level || "Not specified"
        }));

      // Add selected requirement skills
      const selectedSkillNames = selectedRequirements.map(
        (skillName) => {
          const requirement = requirements.find(
            (item) => item.skill === skillName
          );

          return {
            name: skillName,
            level: requirement?.expectedLevel || "Beginner"
          };
        }
      );

      // Avoid duplicate skills
      const combinedSkills = [
        ...enteredSkills,
        ...selectedSkillNames.filter(
          (selected) =>
            !enteredSkills.some(
              (entered) =>
                entered.name.toLowerCase() ===
                selected.name.toLowerCase()
            )
        )
      ];

      const response = await fetch(
        `${API_URL}/api/roadmap`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            education,
            careerGoal: goal,
            skills: combinedSkills,
            interests,
            studyHours
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            data.error ||
            "Could not generate roadmap."
        );
      }

      setResult(data);
    } catch (error) {
      setRoadmapError(
        error.message ||
          "Something went wrong while generating roadmap."
      );
    } finally {
      setLoading(false);
    }
  }
  

  // Generate AI Project Recommendations
  async function loadProjectRecommendations() {
    if (!goal.trim()) {
      setProjectsError("Please enter your career goal first.");
      return;
    }

    if (!token) {
      navigate("/login");
      return;
    }

    setProjectsLoading(true);
    setProjectsError("");
    setProjectRecommendations([]);

    try {
      const enteredSkills = skills
        .filter((skill) => skill.name.trim())
        .map((skill) => ({
          name: skill.name.trim(),
          level: skill.level || "Not specified"
        }));

      const selectedSkillNames = selectedRequirements.map(
        (skillName) => {
          const requirement = requirements.find(
            (item) => item.skill === skillName
          );

          return {
            name: skillName,
            level: requirement?.expectedLevel || "Not specified"
          };
        }
      );

      const combinedSkills = [
        ...enteredSkills,
        ...selectedSkillNames.filter(
          (selected) =>
            !enteredSkills.some(
              (entered) =>
                entered.name.toLowerCase() ===
                selected.name.toLowerCase()
            )
        )
      ];

      const response = await fetch(
        `${API_URL}/api/project-recommendations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            careerGoal: goal,
            education,
            skills: combinedSkills,
            interests,
            skillGaps: missingSkills.map((item) => item.skill),
            studyHours
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not generate project recommendations."
        );
      }

      setProjectRecommendations(
        Array.isArray(data.projects) ? data.projects : []
      );

      if (!Array.isArray(data.projects) || data.projects.length === 0) {
        setProjectsError("No projects received. Please try again.");
      }
    } catch (error) {
      setProjectsError(
        error.message || "Unable to load project recommendations."
      );
    } finally {
      setProjectsLoading(false);
    }
  }

  // Toggle task completion
  function toggleTask(taskId) {
    setCompletedTaskIds((previous) => {
      if (previous.includes(taskId)) {
        return previous.filter((id) => id !== taskId);
      }

      return [...previous, taskId];
    });
  }

  // Get roadmap weeks and tasks
  const weeklyRoadmap = getWeeklyRoadmap(result);

  const roadmapTasks = weeklyRoadmap.flatMap(
    (week, weekIndex) =>
      getWeekTasks(week).map((task, taskIndex) => ({
        task,
        taskId: `week-${weekIndex}-task-${taskIndex}`,
        weekIndex,
        taskIndex
      }))
  );

  const totalTasks = roadmapTasks.length;

  const completedTasks = roadmapTasks.filter((item) =>
    completedTaskIds.includes(item.taskId)
  ).length;

  const progressPercentage =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  // Support skillAnalysis as either object or array
  const skillAnalysisItems = Array.isArray(result?.skillAnalysis)
    ? result.skillAnalysis
    : result?.skillAnalysis
      ? [result.skillAnalysis]
      : [];

  return (
    <div className="profile-builder">
      <h1 className="profile-title">
        Career Profile Builder
      </h1>

      {/* Profile Form */}
      <div className="profile-form">
        {/* Personal and Educational Details */}
        <div className="profile-section personal-grid">
          <h2>Personal & Educational Details</h2>

          <div>
            <label>Education</label>

            <select
              value={education}
              onChange={(e) => setEducation(e.target.value)}
            >
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
              <option value="Graduate">Graduate</option>
              <option value="Postgraduate">Postgraduate</option>
            </select>
          </div>

          <div>
            <label>Daily Study Hours</label>

            <select
              value={studyHours}
              onChange={(e) => setStudyHours(e.target.value)}
            >
              <option value="1">1 hour</option>
              <option value="2">2 hours</option>
              <option value="3">3 hours</option>
              <option value="4">4 hours</option>
              <option value="5">5 hours</option>
              <option value="6">6+ hours</option>
            </select>
          </div>
        </div>

        {/* Career Goal and Skills */}
        <div className="career-skills-grid">
          {/* Career Goal */}
          <div className="profile-section">
            <h2>Desired Career</h2>

            <label>Career Goal</label>

            <input
              type="text"
              placeholder="e.g. Data Scientist"
              value={goal}
              onChange={(e) => {
                setGoal(e.target.value);
                setRequirements([]);
                setSelectedRequirements([]);
                setAnalysisVisible(false);
              }}
            />

            <button
              type="button"
              onClick={loadCareerRequirements}
              disabled={requirementsLoading}
            >
              {requirementsLoading
                ? "Loading Requirements..."
                : "Load Career Requirements"}
            </button>

            {requirementsError && (
              <p className="error-message">
                {requirementsError}
              </p>
            )}
          </div>

          {/* Skills */}
          <div className="profile-section">
            <h2>Skills & Skill Levels</h2>

            <div className="skills-list">
              {skills.map((skill, index) => (
                <div className="skill-row" key={index}>
                  <input
                    type="text"
                    placeholder="Add a skill"
                    value={skill.name}
                    onChange={(e) =>
                      updateSkill(index, "name", e.target.value)
                    }
                  />

                  <select
                    value={skill.level}
                    onChange={(e) =>
                      updateSkill(index, "level", e.target.value)
                    }
                  >
                    <option value="">Select Level</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>

                  {skills.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSkill(index)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button type="button" onClick={addSkill}>
              + Add a skill
            </button>
          </div>
        </div>

        {/* Interests - smaller textarea */}
        <div className="profile-section">
          <h2>Interests</h2>

          <textarea
            className="interest-input"
            placeholder="e.g. AI, problem solving, data"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            rows={2}
          />
        </div>

        {/* Career Requirements Checklist */}
        {requirements.length > 0 && (
          <div className="profile-section requirements-section">
            <h2>Skill Requirements for {goal}</h2>

            <p>Select the skills you already know.</p>

            <p>
              Selected: {selectedRequirements.length} /{" "}
              {requirements.length}
            </p>

            <div className="requirements-list">
              {requirements.map((item, index) => (
                <label
                  className="requirement-item"
                  key={index}
                >
                  <input
                    type="checkbox"
                    checked={selectedRequirements.includes(
                      item.skill
                    )}
                    onChange={() =>
                      toggleRequirement(item.skill)
                    }
                  />

                  <div className="requirement-info">
                    <strong>{item.skill}</strong>

                    <p>{item.description}</p>

                    <small>
                      Category: {item.category || "General"}
                      {" | "}
                      Expected:{" "}
                      {item.expectedLevel || "Not specified"}
                      {" | "}
                      {item.importance || "Recommended"}
                    </small>
                  </div>
                </label>
              ))}
            </div>

            <button
              type="button"
              onClick={analyzeSkills}
            >
              Analyze Skills
            </button>

            {/* Skill Analysis */}
            {analysisVisible && (
              <div className="analysis-section">
                <h3>Skill Analysis</h3>

                <div className="analysis-overview">
                  <div className="analysis-match">
                    <strong>{matchPercentage}%</strong>
                    <span>Skill Match</span>
                  </div>

                  <div className="analysis-stats">
                    <div className="analysis-stat">
                      <strong>{knownSkills.length}</strong>
                      <span>Known Skills</span>
                    </div>

                    <div className="analysis-stat">
                      <strong>{missingSkills.length}</strong>
                      <span>Skill Gaps</span>
                    </div>

                    <div className="analysis-stat">
                      <strong>{requirements.length}</strong>
                      <span>Required</span>
                    </div>
                  </div>
                </div>

                <div className="analysis-skill-group">
                  <h3>Skills You Know</h3>

                  {knownSkills.length > 0 ? (
                    <ul>
                      {knownSkills.map((item, index) => (
                        <li key={index}>{item.skill}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>No skills selected yet.</p>
                  )}
                </div>

                <div className="analysis-skill-group">
                  <h3>Skills to Learn</h3>

                  {missingSkills.length > 0 ? (
                    <ul>
                      {missingSkills.map((item, index) => (
                        <li key={index}>{item.skill}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>
                      You have selected all required skills!
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Generate Roadmap */}
        <div className="generate-section">
          <button
            type="button"
            onClick={createRoadmap}
            disabled={loading}
          >
            {loading
              ? "Generating Your Roadmap..."
              : "Generate AI Roadmap"}
          </button>

          {roadmapError && (
            <p className="error-message">
              {roadmapError}
            </p>
          )}
        </div>
      </div>

      {/* Generated Roadmap */}
      {result && (
        <div className="roadmap-result">
          {/* Career Goal, Education and Study Hours */}
          <div className="result-section">
            <h2>Your Career Roadmap</h2>

            <div className="result-card">
              <p>
                <strong>Career Goal:</strong>{" "}
                {result.careerGoal || goal}
              </p>

              <p>
                <strong>Education:</strong>{" "}
                {result.education || education}
              </p>

              <p>
                <strong>Study Hours:</strong>{" "}
                {result.studyHours || studyHours} hours/day
              </p>
            </div>
          </div>

          {/* Strengths */}
          {result.strengths && (
            <div className="result-section">
              <h3>Your Strengths</h3>
              {renderSafe(result.strengths)}
            </div>
          )}

          {/* Skill Analysis Bar Graph */}
          {skillAnalysisItems.length > 0 && (
            <div className="result-section analysis-section">
              <h3>Skill Analysis</h3>

              <p>
                Compare your current skill level with the expected level.
              </p>

              <div className="skill-bar-chart">
                {skillAnalysisItems.map((item, index) => {
                  const current = getLevelValue(
                    item.currentLevel
                  );

                  const expected = getLevelValue(
                    item.expectedLevel
                  );

                  return (
                    <div
                      className="skill-bar-item"
                      key={index}
                    >
                      <div className="skill-bar-heading">
                        <strong>
                          {item.skill || `Skill ${index + 1}`}
                        </strong>

                        {item.status && (
                          <span>{item.status}</span>
                        )}
                      </div>

                      <div className="skill-bar-label">
                        Current:{" "}
                        {item.currentLevel || "Not assessed"}
                      </div>

                      <div className="skill-bar-track">
                        <div
                          className="skill-bar-current"
                          style={{
                            width: `${(current / 3) * 100}%`
                          }}
                        />
                      </div>

                      <div className="skill-bar-label">
                        Expected:{" "}
                        {item.expectedLevel || "Not specified"}
                      </div>

                      <div className="skill-bar-track">
                        <div
                          className="skill-bar-expected"
                          style={{
                            width: `${(expected / 3) * 100}%`
                          }}
                        />
                      </div>

                      {item.recommendation && (
                        <p className="skill-bar-recommendation">
                          {item.recommendation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="skill-chart-legend">
                <span>Current Level</span>
                <span>Expected Level</span>
              </div>
            </div>
          )}

          {/* Skill Requirements */}
          <div className="result-section">
            <h3>Skill Requirements</h3>

            {result.requiredSkills
              ? renderSafe(result.requiredSkills)
              : renderSafe(requirements)}
          </div>

          {/* Skill Gaps */}
          {(result.skillGaps || missingSkills.length > 0) && (
            <div className="result-section">
              <h3>Skill Gaps</h3>

              {result.skillGaps
                ? renderSafe(result.skillGaps)
                : renderSafe(
                    missingSkills.map((item) => item.skill)
                  )}
            </div>
          )}

          {/* Recommendations */}
          {result.recommendations && (
            <div className="result-section">
              <h3>Recommendations</h3>
              {renderSafe(result.recommendations)}
            </div>
          )}

          {/* Weekly Roadmap */}
          <div className="result-section">
            <h3>Weekly Roadmap</h3>

            {/* Progress Summary */}
            <div className="roadmap-progress">
              <div className="roadmap-progress-header">
                <strong>Your Progress</strong>

                <span>
                  {completedTasks} / {totalTasks} tasks completed
                </span>
              </div>

              <div className="roadmap-progress-bar">
                <div
                  className="roadmap-progress-fill"
                  style={{
                    width: `${progressPercentage}%`
                  }}
                />
              </div>

              <p className="roadmap-progress-percentage">
                {progressPercentage}% Completed
              </p>
            </div>

            {weeklyRoadmap.length === 0 ? (
              <p>
                No weekly roadmap found. Please generate your
                roadmap again.
              </p>
            ) : (
              weeklyRoadmap.map((week, weekIndex) => {
                const weekTasks = getWeekTasks(week);

                return (
                  <div
                    className="result-card roadmap-week"
                    key={weekIndex}
                  >
                    <h4>
                      Week{" "}
                      {week.week || weekIndex + 1}
                      {week.topic ? `: ${week.topic}` : ""}
                    </h4>

                    {week.focus && (
                      <p>
                        <strong>Focus:</strong>{" "}
                        {renderSafe(week.focus)}
                      </p>
                    )}

                    {weekTasks.length === 0 ? (
                      <p>
                        No tasks available for this week.
                      </p>
                    ) : (
                      <div className="roadmap-task-list">
                        {weekTasks.map((task, taskIndex) => {
                          const taskId =
                            `week-${weekIndex}-task-${taskIndex}`;

                          const taskText = getTaskText(task);

                          const isCompleted =
                            completedTaskIds.includes(taskId);

                          return (
                            <label
                              className={`roadmap-task ${
                                isCompleted ? "completed" : ""
                              }`}
                              key={taskId}
                            >
                              <input
                                type="checkbox"
                                checked={isCompleted}
                                onChange={() =>
                                  toggleTask(taskId)
                                }
                              />

                              <span
                                className={
                                  isCompleted
                                    ? "task-completed"
                                    : ""
                                }
                              >
                                {taskText}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}


      {/* AI Project Recommendations */}
      <div className="result-section project-recommendations">
        <h3>AI Project Recommendations</h3>

        <p>
          Get practical projects based on your career goal,
          current skills and skill gaps.
        </p>

        <button
          type="button"
          onClick={loadProjectRecommendations}
          disabled={projectsLoading}
        >
          {projectsLoading
            ? "Generating Projects..."
            : "Get Project Recommendations"}
        </button>

        {projectsError && (
          <p className="error-message">{projectsError}</p>
        )}

        {projectRecommendations.length > 0 && (
          <div className="project-grid">
            {projectRecommendations.map((project, index) => (
              <div className="result-card project-card" key={index}>
                <h4>{project.title || `Project ${index + 1}`}</h4>

                <p>
                  <strong>Difficulty:</strong>{" "}
                  {project.difficulty || "Not specified"}
                </p>

                <p>
                  {project.description || "No description available."}
                </p>

                <p><strong>Skills Required:</strong></p>
                <div className="project-tags">
                  {(Array.isArray(project.skillsRequired)
                    ? project.skillsRequired : []
                  ).map((skill, i) => (
                    <span key={i}>{skill}</span>
                  ))}
                </div>

                <p><strong>Skills Developed:</strong></p>
                <div className="project-tags">
                  {(Array.isArray(project.skillsDeveloped)
                    ? project.skillsDeveloped : []
                  ).map((skill, i) => (
                    <span key={i}>{skill}</span>
                  ))}
                </div>

                <p>
                  <strong>Estimated Duration:</strong>{" "}
                  {project.estimatedDuration || "Not specified"}
                </p>

                <p>
                  <strong>Portfolio Value:</strong>{" "}
                  {project.portfolioValue || "Not specified"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>


      <button
        type="button"
        onClick={() => navigate("/dashboard")}
      >
        Back to Dashboard
      </button>
    </div>
  );
}