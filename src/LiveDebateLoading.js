import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiCpu, FiTrendingUp, FiTarget, FiDollarSign, FiCheckCircle } from "react-icons/fi";
import "./LiveDebateLoading.css";

const agents = [
  { id: "idea", name: "Idea Agent", role: "Optimist", icon: <FiCpu />, color: "#3b82f6", msg: "This idea solves a real user problem perfectly." },
  { id: "market", name: "Market Agent", role: "Critic", icon: <FiTrendingUp />, color: "#ef4444", msg: "However, competition in this space is intense. We need strong differentiation." },
  { id: "strategy", name: "Strategy Agent", role: "Creative", icon: <FiTarget />, color: "#8b5cf6", msg: "We can target a micro-niche segment initially to build a core community." },
  { id: "finance", name: "Finance Agent", role: "Practical", icon: <FiDollarSign />, color: "#10b981", msg: "Revenue potential is highly scalable with a freemium SaaS model." },
  { id: "final", name: "Final Decision Agent", role: "Executive", icon: <FiCheckCircle />, color: "#f59e0b", msg: "Verdict: Viable. Proceeding with optimized execution blueprints." }
];

const timelineSteps = [
  "Idea received",
  "Market analysis",
  "Competitor scan",
  "Strategy refinement",
  "Final verdict"
];

function LiveDebateLoading() {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    // Reveal a new message every 2.5 seconds
    const interval = setInterval(() => {
      setVisibleCount(prev => {
        if (prev < agents.length) return prev + 1;
        clearInterval(interval);
        return prev;
      });
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  const visibleMessages = agents.slice(0, visibleCount);
  const currentStep = visibleCount;

  // Key Insight Popups logic
  const showInsight = visibleCount === 2 || visibleCount === 4;

  let meterLabel = "🟢 Smooth Idea Validation";
  let meterColor = "#10b981";
  if (visibleCount === 2) { meterLabel = "🟡 Identifying Risks..."; meterColor = "#f59e0b"; }
  if (visibleCount >= 4) { meterLabel = "🟢 Consensus Reached"; meterColor = "#3b82f6"; }

  return (
    <div className="live-debate-wrapper">
      <motion.div 
        className="live-debate-container glass glow-box"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="debate-header">
          <h2>Analyzing Your Startup Idea...</h2>
          <p>Our AI agents are collaborating to validate and refine your concept in real-time.</p>
        </div>

        <div className="debate-layout">
          {/* Left: Chat Panel */}
          <div className="debate-chat-panel">
            <AnimatePresence>
              {visibleMessages.map((agent, index) => (
                <motion.div 
                  key={agent.id} 
                  className="debate-msg glass hover-3d"
                  initial={{ opacity: 0, x: -20, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: 'auto' }}
                  transition={{ duration: 0.4 }}
                  style={{ borderLeft: `4px solid ${agent.color}` }}
                >
                  <div className="agent-header">
                    <span className="agent-icon" style={{ backgroundColor: `${agent.color}20`, color: agent.color }}>
                      {agent.icon}
                    </span>
                    <strong className="agent-name">{agent.name}</strong>
                    <span className="agent-role" style={{ color: agent.color }}>{agent.role}</span>
                  </div>
                  <div className="agent-text">
                    {agent.msg}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {visibleCount < agents.length && (
              <div className="typing-indicator">
                 <span className="dot"></span><span className="dot"></span><span className="dot"></span>
              </div>
            )}
          </div>

          {/* Right: Insights & Progress */}
          <div className="debate-sidebar">
            
            <div className="debate-card glass">
               <h4 style={{marginTop:0, marginBottom:'15px'}}>🎭 Debate Intensity Meter</h4>
               <div className="intensity-meter-bg">
                 <motion.div 
                   className="intensity-meter-fill" 
                   initial={{ width: '0%' }}
                   animate={{ width: `${(visibleCount / agents.length) * 100}%`, backgroundColor: meterColor }}
                   transition={{ duration: 0.5 }}
                 ></motion.div>
               </div>
               <p className="meter-label" style={{ fontWeight: 'bold', color: meterColor }}>{meterLabel}</p>
            </div>

            <div className="debate-card glass timeline-card">
               <h4 style={{marginTop:0}}>⏱️ Thinking Timeline</h4>
               <ul className="timeline-list">
                 {timelineSteps.map((step, idx) => (
                   <li key={idx} className={`timeline-item ${idx < currentStep ? "completed" : idx === currentStep ? "active" : "pending"}`}>
                     <span className="step-icon">
                       {idx < currentStep ? "✔" : idx === currentStep ? "⚡" : "⏳"}
                     </span> 
                     {step}
                   </li>
                 ))}
               </ul>
            </div>

            {/* Simulated Live Popups */}
            <AnimatePresence>
              {showInsight && (
                <motion.div 
                  className="insight-popup glow-box"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <span className="insight-icon">{visibleCount === 2 ? "⚠️" : "💡"}</span>
                  <div className="insight-text">
                    <strong>{visibleCount === 2 ? "Strong competitors identified" : "High demand detected in this niche"}</strong>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>
        
        {/* Bottom Processing Footer */}
        <div className="debate-footer glass">
          <div className="spinner-small"></div>
          {visibleCount >= agents.length ? (
            <motion.span initial={{opacity:0}} animate={{opacity:1}} style={{color:'#10b981', fontWeight:'bold'}}>
              Verdict Reached! Finalizing generation...
            </motion.span>
          ) : (
            <span>Generating your startup insights and MVP architecture...</span>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default LiveDebateLoading;
