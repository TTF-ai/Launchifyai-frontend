import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight, FiSkipForward } from "react-icons/fi";
import { FaRocket } from "react-icons/fa";
import "./Onboarding.css";

function Onboarding() {
  const navigate = useNavigate();
  const [prefs, setPrefs] = useState({
    name: "",
    role: "Founder",
    goal: "startup",
    budget_range: "low",
    skill_level: "beginner",
    preferred_industry: "",
    time_availability: "part-time"
  });

  const handleSkip = () => {
    localStorage.setItem("userProfile", JSON.stringify({ skipped: true }));
    navigate("/home");
  };

  const handleContinue = async () => {
    localStorage.setItem("userProfile", JSON.stringify(prefs));
    try {
      const token = localStorage.getItem("token");
      if (token) {
        await fetch(`http://127.0.0.1:8000/update-profile`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
          body: JSON.stringify(prefs)
        });
      }
    } catch (err) {
      console.error("Failed to sync profile", err);
    }
    navigate("/home");
  };

  return (
    <div className="onboarding-page dark">
       <div className="animated-bg">
        <div className="glow-sphere sphere-1"></div>
        <div className="glow-sphere sphere-2"></div>
      </div>

      <div className="onboarding-container glass">
        <div className="onboarding-header">
          <FaRocket className="logo-icon text-gradient" />
          <h2>Profile Setup</h2>
          <p>Personalize your AI co-founder experience.</p>
        </div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <label className="onboarding-label">Your Name</label>
          <input 
            type="text" 
            placeholder="John Doe" 
            value={prefs.name}
            onChange={e => setPrefs({...prefs, name: e.target.value})}
            className="onboarding-select"
          />

          <label className="onboarding-label">Role</label>
          <select 
            className="onboarding-select"
            value={prefs.role}
            onChange={e => setPrefs({...prefs, role: e.target.value})}
          >
            <option value="Student">Student</option>
            <option value="Founder">Founder</option>
            <option value="Developer">Developer</option>
          </select>

          <label className="onboarding-label">Goal</label>
          <select 
            className="onboarding-select"
            value={prefs.goal}
            onChange={e => setPrefs({...prefs, goal: e.target.value})}
          >
            <option value="startup">Build a Startup</option>
            <option value="learning">Learning & Exploring</option>
            <option value="hackathon">Hackathon Project</option>
            <option value="funding">Seeking Funding</option>
          </select>

          <label className="onboarding-label">Preferred Industry</label>
          <input 
            type="text" 
            placeholder="AI, Healthtech, Fintech..." 
            value={prefs.preferred_industry}
            onChange={e => setPrefs({...prefs, preferred_industry: e.target.value})}
            className="onboarding-select"
          />

          <label className="onboarding-label">Budget Range</label>
          <select 
            className="onboarding-select"
            value={prefs.budget_range}
            onChange={e => setPrefs({...prefs, budget_range: e.target.value})}
          >
            <option value="low">Bootstrapped ($0 - $1K)</option>
            <option value="medium">Modest ($1K - $10K)</option>
            <option value="high">Funded ($10K+)</option>
          </select>

          <label className="onboarding-label">Skill Level</label>
          <select 
            className="onboarding-select"
            value={prefs.skill_level}
            onChange={e => setPrefs({...prefs, skill_level: e.target.value})}
          >
            <option value="beginner">Beginner (No Code / Ideation)</option>
            <option value="intermediate">Intermediate (Some technical/business skills)</option>
            <option value="advanced">Advanced (Experienced Founder/Dev)</option>
          </select>

          <label className="onboarding-label">Time Availability</label>
          <select 
            className="onboarding-select"
            value={prefs.time_availability}
            onChange={e => setPrefs({...prefs, time_availability: e.target.value})}
          >
            <option value="part-time">Part-time (Evenings & Weekends)</option>
            <option value="full-time">Full-time</option>
          </select>



          <div className="onboarding-actions">
            <button onClick={handleSkip} className="btn btn-ghost">Skip for now <FiSkipForward/></button>
            <button onClick={handleContinue} className="btn btn-primary glass-btn">Continue <FiArrowRight/></button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Onboarding;
