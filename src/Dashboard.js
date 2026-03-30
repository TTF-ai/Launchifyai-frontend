import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  FiLogOut, FiDownload, FiPlus, FiUser, FiHome, FiCpu,
  FiActivity, FiGlobe, FiShield, FiZap, FiMonitor, FiSettings, FiLayers, FiDollarSign, FiType, FiArrowRight, FiCalendar,
  FiTrendingUp, FiPieChart, FiAlertCircle, FiBarChart2, FiCrosshair, FiStar
} from "react-icons/fi";
import { FaRocket } from "react-icons/fa";
import ReactMarkdown from "react-markdown";
import { API_BASE_URL } from "./config";
import "./Dashboard.css";
import LiveDebateLoading from "./LiveDebateLoading";

function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0); 
  const [activeStep, setActiveStep] = useState(0); // 0: Form1, 1: Name select, 2: Theme select, 3: Output

  const [formData, setFormData] = useState({
    industry: "",
    targetAudience: "General Consumers",
    problem: "Inefficiency & Time Loss",
    budget: "₹1L - ₹5L",
    region: "India",
    idea: "", // free text
    location: "",
    startupName: "",
    brandTheme: "Modern & Minimalist"
  });

  const [validationData, setValidationData] = useState(null);

  const [suggestedNames, setSuggestedNames] = useState([]);
  const [startupData, setStartupData] = useState(null);
  const [history, setHistory] = useState([]);
  
  // Execution Screen States
  const [activeTab, setActiveTab] = useState("pitch"); // pitch, mvp, team, investor, roadmap
  const [mvpHtml, setMvpHtml] = useState("");
  const [roadmapData, setRoadmapData] = useState([]);
  const [teamChat, setTeamChat] = useState([]);
  const [teamRole, setTeamRole] = useState("CEO");
  const [chatInput, setChatInput] = useState("");
  const [investorChat, setInvestorChat] = useState([]);
  const [investorInput, setInvestorInput] = useState("");
  const [investorResult, setInvestorResult] = useState(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [currentFactIndex, setCurrentFactIndex] = useState(0);

  const startupFacts = [
    "Airbnb's first pitch deck was rejected by 7 prominent Silicon Valley investors.",
    "Companies with a strong design-centric approach outperform the S&P 500 by 211%.",
    "Y Combinator startups have a combined valuation of over $600 Billion.",
    "The most successful founders pivot their core idea at least once within the first year.",
    "A clean, functional MVP is statistically better at converting early users than a feature-bloated app."
  ];

  useEffect(() => {
    if (isActionLoading) {
      const interval = setInterval(() => {
        setCurrentFactIndex(prev => (prev + 1) % startupFacts.length);
      }, 3500);
      return () => clearInterval(interval);
    }
  }, [isActionLoading]);

  const safeParseJSON = (str) => {
    if (typeof str !== "string") return null;
    try { return JSON.parse(str); } catch { return null; }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await fetch(`${API_BASE_URL}/my-startups`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.startups) {
        setHistory(data.startups.reverse());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleValidateIdea = async (e) => {
    e.preventDefault();
    if (!formData.industry && !formData.idea) return;
    
    setLoading(true);
    setLoadingStep(1); // Consulting Agents
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/validate-idea`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ 
          industry: formData.industry, 
          problem: formData.problem, 
          idea: formData.idea, 
          location: formData.location 
        })
      });
      const data = await res.json();
      if (data.final_decision) {
        setValidationData(data);
        setActiveStep(1); // Move to Validation Screen
      }
    } catch (err) {
      console.error(err);
      alert("Failed to validate idea. Please try again.");
    } finally {
      setLoading(false);
      setLoadingStep(0);
    }
  };

  const handleNextToNames = async () => {
    // Phase 2: Naming
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/suggest-names`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ 
          industry: formData.industry, 
          audience: formData.targetAudience, 
          problem: formData.problem, 
          region: formData.region 
        })
      });
      const data = await res.json();
      if (data.names && data.names.length > 0) {
        setSuggestedNames(data.names);
        setActiveStep(2); // Names
      }
    } catch (err) {
      console.error(err);
      alert("Failed to fetch startup names. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectName = (name) => {
    setFormData({ ...formData, startupName: name });
    setActiveStep(3); // Theme Selector
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!formData.startupName || !formData.brandTheme) return;
    
    setLoading(true);
    setStartupData(null);

    try {
      const token = localStorage.getItem("token");
      const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };

      setLoadingStep(1);
      const ideaRes = await fetch(`${API_BASE_URL}/api/generate-idea`, {
        method: 'POST', headers, body: JSON.stringify({ industry: formData.industry, startup_name: formData.startupName })
      });
      const ideaData = await ideaRes.json();
      
      setLoadingStep(2);
      const marketRes = await fetch(`${API_BASE_URL}/api/analyze-market`, {
        method: 'POST', headers, body: JSON.stringify({ idea: ideaData.idea })
      });
      const marketData = await marketRes.json();

      setLoadingStep(3);
      const compRes = await fetch(`${API_BASE_URL}/api/analyze-competitors`, {
        method: 'POST', headers, body: JSON.stringify({ idea: ideaData.idea })
      });
      const compData = await compRes.json();

      setLoadingStep(4);
      const stratRes = await fetch(`${API_BASE_URL}/api/generate-strategy`, {
        method: 'POST', headers, body: JSON.stringify({ 
          idea: ideaData.idea, 
          market_analysis: marketData.market_analysis, 
          competitor_analysis: compData.competitor_analysis 
        })
      });
      const stratData = await stratRes.json();

      setLoadingStep(5);
      const pitchRes = await fetch(`${API_BASE_URL}/api/generate-pitch`, {
        method: 'POST', headers, body: JSON.stringify({ 
          name: formData.startupName,
          theme: formData.brandTheme,
          idea: ideaData.idea, 
          market_analysis: marketData.market_analysis, 
          competitor_analysis: compData.competitor_analysis,
          marketing: stratData.marketing,
          branding: stratData.branding
        })
      });
      const pitchData = await pitchRes.json();

      const finalData = {
        name: formData.startupName,
        industry: formData.industry,
        theme: formData.brandTheme,
        idea: ideaData.idea,
        market: marketData.market_analysis,
        competitors: compData.competitor_analysis,
        branding: stratData.branding,
        marketing: stratData.marketing,
        pitch: pitchData.pitch,
        pitch_deck: pitchData.pitch_deck
      };
      
      setStartupData(finalData);
      setActiveStep(20);
      setActiveTab("pitch");
      await fetchHistory();

    } catch (err) {
      console.error(err);
      alert("AI Generation failed.");
      setActiveStep(0);
    } finally {
      setLoading(false);
      setLoadingStep(0);
    }
  };

  const loadFromHistory = (item) => {
    setFormData({
      industry: item.industry || item.startup_idea?.substring(0, 15) || "",
      startupName: item.name || "Historical Startup",
      brandTheme: item.theme || "Modern"
    });
    setStartupData({
      name: item.name || "Historical Startup",
      industry: item.industry || "Unknown",
      theme: item.theme || "Modern",
      idea: item.startup_idea || item.idea,
      market: item.market_analysis || item.market,
      competitors: item.competitor_analysis || item.competitors,
      branding: item.branding,
      marketing: item.marketing,
      pitch: item.pitch,
      pitch_deck: item.pitch_deck || "pitch_deck.pptx"
    });
    setActiveStep(20);
    setActiveTab("pitch");
  };

  const downloadPPT = async () => {
    if (!startupData || !startupData.pitch_deck) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/download-ppt?file=${encodeURIComponent(startupData.pitch_deck)}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${startupData.name.replace(/\s+/g,"_")}_Pitch_Deck.pptx`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch (error) {
      console.error("Error downloading PPT", error);
    }
  };

  // Execution API Calls
  const fetchMvp = async () => {
    if (mvpHtml) return;
    setIsActionLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/generate-mvp`, {
        method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ idea: startupData.idea, theme: startupData.theme })
      });
      const data = await res.json();
      setMvpHtml(data.html);
    } catch (err) { console.error(err); }
    setIsActionLoading(false);
  };

  const fetchRoadmap = async () => {
    if (roadmapData.length) return;
    setIsActionLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/generate-roadmap`, {
        method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ idea: startupData.idea })
      });
      const data = await res.json();
      setRoadmapData(data.roadmap);
    } catch (err) { console.error(err); }
    setIsActionLoading(false);
  };

  const handleTeamChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const newMsg = { sender: "Founder", text: chatInput };
    setTeamChat(prev => [...prev, newMsg]);
    setChatInput("");
    setIsActionLoading(true);
    try {
      const historyStr = teamChat.map(m => `${m.sender}: ${m.text}`).join("\n");
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/simulate-team`, {
        method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ idea: startupData.idea, role: teamRole, message: newMsg.text, history: historyStr })
      });
      const data = await res.json();
      setTeamChat(prev => [...prev, { sender: teamRole, text: data.reply }]);
    } catch(err) { console.error(err); }
    setIsActionLoading(false);
  };

  const handleInvestorChat = async (e) => {
    e.preventDefault();
    if (!investorInput.trim()) return;
    const newMsg = { sender: "Founder", text: investorInput };
    setInvestorChat(prev => [...prev, newMsg]);
    setInvestorInput("");
    setIsActionLoading(true);
    try {
      const historyStr = investorChat.map(m => `${m.sender}: ${m.text}`).join("\n");
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/simulate-team`, {
        method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ idea: startupData.idea, role: "Silicon Valley Investor", message: newMsg.text, history: historyStr })
      });
      const data = await res.json();
      setInvestorChat(prev => [...prev, { sender: "Investor", text: data.reply }]);
    } catch(err) { console.error(err); }
    setIsActionLoading(false);
  };

  const handleInvestorEvaluate = async () => {
    setIsActionLoading(true);
    try {
      const historyStr = investorChat.map(m => `${m.sender}: ${m.text}`).join("\n");
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/evaluate-investor`, {
        method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ idea: startupData.idea, answers_json: JSON.stringify({ chat_log: historyStr }) })
      });
      const data = await res.json();
      setInvestorResult(data);
    } catch(err) { console.error(err); }
    setIsActionLoading(false);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === "mvp") fetchMvp();
    if (tab === "roadmap") fetchRoadmap();
  };

  const userProfile = JSON.parse(localStorage.getItem("userProfile") || "{}");
  const userName = userProfile.name || "Founder";

  return (
    <div className="dashboard-container dark">
      <div className="animated-bg">
        <div className="glow-sphere sphere-1"></div>
        <div className="glow-sphere sphere-2"></div>
      </div>

      <nav className="dashboard-nav glass">
        <div className="nav-logo">
          <FaRocket className="logo-icon text-gradient" />
          <span>LaunchifyAI</span>
        </div>
        <div className="nav-actions">
           <button onClick={() => navigate('/home')} className="icon-btn" title="Back to Home"><FiHome /></button>
           <button onClick={() => navigate('/settings')} className="icon-btn" title="Settings"><FiSettings /></button>
           <button onClick={handleLogout} className="btn btn-ghost btn-sm" style={{marginLeft: "10px"}}>
             <FiLogOut className="inline-icon" /> Logout
           </button>
        </div>
      </nav>

      <div className="dashboard-layout">
        {/* LEFT SIDEBAR */}
        <aside className="dashboard-sidebar glass glow-box">
          <button className="btn btn-primary btn-full glass-btn" onClick={() => { setActiveStep(0); setStartupData(null); setValidationData(null); setFormData({...formData, industry: "", idea: "", location: "", startupName: ""}); }}>
            <FiPlus className="inline-icon" /> New Startup
          </button>

          <div className="sidebar-history">
            <h4>Your Startups</h4>
            {history.length > 0 ? history.map((item, idx) => (
              <div key={idx} className="history-item hover-bg" onClick={() => loadFromHistory(item)}>
                {item.name || `Startup ${idx + 1}`}
              </div>
            )) : <p className="no-history">No recent startups</p>}
          </div>

          <div className="sidebar-footer">
            <div className="user-profile">
              <div className="user-avatar"><FiUser /></div>
              <span>{userName}</span>
            </div>
          </div>
        </aside>

        {/* MAIN WORKSPACE */}
        <main className="dashboard-workspace">
          {activeStep === 0 && !loading && (
            <motion.div className="form-workspace glass glow-box" initial={{opacity:0}} animate={{opacity:1}}>
              <div className="workspace-header">
                <h2>Phase 1: Market Fit</h2>
                <p>Define your core business parameters.</p>
              </div>
              
              <form onSubmit={handleValidateIdea} className="startup-config-form">
                  <div className="input-group">
                    <label>Free-text Idea (Optional)</label>
                    <div className="input-wrapper">
                      <textarea name="idea" value={formData.idea} onChange={handleInputChange} placeholder="Describe your full startup idea here..." rows="3" style={{width: '100%', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', padding: '10px'}} />
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Industry / Niche *</label>
                    <div className="input-wrapper">
                      <input type="text" name="industry" value={formData.industry} onChange={handleInputChange} placeholder="e.g. AI Healthcare, FinTech" required={!formData.idea} />
                    </div>
                  </div>
                  
                  <div className="input-group">
                    <label>Target Audience</label>
                    <div className="input-wrapper">
                      <select name="targetAudience" value={formData.targetAudience} onChange={handleInputChange}>
                        <option value="General Consumers">General Consumers (B2C)</option>
                        <option value="Small Businesses">Small Businesses (SMBs)</option>
                        <option value="Enterprise">Enterprise (B2B)</option>
                        <option value="Students">Students & Gen Z</option>
                        <option value="Freelancers">Freelancers & Creators</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Problem to Solve</label>
                    <div className="input-wrapper">
                      <select name="problem" value={formData.problem} onChange={handleInputChange}>
                        <option value="Inefficiency & Time Loss">Inefficiency & Time Loss</option>
                        <option value="High Costs">High Costs</option>
                        <option value="Lack of Accessibility">Lack of Accessibility</option>
                        <option value="Poor User Experience">Poor User Experience</option>
                        <option value="Security & Trust">Security & Trust</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="input-group">
                    <label>Budget Range</label>
                    <div className="input-wrapper">
                      <select name="budget" value={formData.budget} onChange={handleInputChange}>
                        <option value="₹10K - ₹50K">₹10K - ₹50K</option>
                        <option value="₹50K - ₹1L">₹50K - ₹1L</option>
                        <option value="₹1L - ₹5L">₹1L - ₹5L</option>
                        <option value="₹5L+">₹5L+</option>
                      </select>
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Target Location (Optional)</label>
                    <div className="input-wrapper">
                      <input type="text" name="location" value={formData.location} onChange={handleInputChange} placeholder="e.g. San Francisco, Global" />
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Region Focus</label>
                    <div className="input-wrapper">
                      <select name="region" value={formData.region} onChange={handleInputChange}>
                        <option value="India">India</option>
                        <option value="North America">North America</option>
                        <option value="Europe">Europe</option>
                        <option value="Global">Global</option>
                      </select>
                    </div>
                  </div>

                <button type="submit" className="btn btn-primary btn-large generate-btn btn-full hover-3d glass-btn">
                  Validate Idea <FiZap className="inline-icon" />
                </button>
              </form>
            </motion.div>
          )}

          {activeStep === 1 && validationData && !loading && (
            <motion.div className="validation-workspace" initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}}>
              <div className="workspace-header">
                <h2 className="text-gradient"><FiActivity className="inline-icon"/> AI Validation Engine</h2>
                <p>Real-time debate and market verdict from our multi-agent board.</p>
              </div>

              {/* BENTO GRID */}
              <div className="bento-grid" style={{
                display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '15px', marginBottom: '30px'
              }}>
                <div className="bento-card glass glow-box" style={{gridColumn: 'span 4', padding: '20px', textAlign: 'center'}}>
                  <h4 style={{margin: '0 0 10px', color: '#94a3b8'}}>Startup Score</h4>
                  <div style={{fontSize: '3rem', fontWeight: 'bold', color: validationData.final_decision.startup_score > 70 ? '#10b981' : '#f59e0b'}}>{validationData.final_decision.startup_score}/100</div>
                </div>
                <div className="bento-card glass glow-box" style={{gridColumn: 'span 8', padding: '20px'}}>
                  <h4 style={{margin: '0 0 10px', color: '#94a3b8'}}>Investor Verdict</h4>
                  <p style={{fontSize: '1.1rem', margin: 0}}>{validationData.final_decision.final_decision}</p>
                </div>
                
                <div className="bento-card glass" style={{gridColumn: 'span 3', padding: '15px'}}>
                  <span style={{color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems:'center', gap:'5px'}}><FiPieChart/> Market Size</span>
                  <div style={{fontSize: '1.2rem', fontWeight: 'bold', marginTop: '5px'}}>{validationData.final_decision.market_size}</div>
                </div>
                <div className="bento-card glass" style={{gridColumn: 'span 3', padding: '15px'}}>
                  <span style={{color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems:'center', gap:'5px'}}><FiTrendingUp/> Demand Trend</span>
                  <div style={{fontSize: '1.2rem', fontWeight: 'bold', marginTop: '5px'}}>{validationData.final_decision.demand_trend}</div>
                </div>
                <div className="bento-card glass" style={{gridColumn: 'span 3', padding: '15px'}}>
                  <span style={{color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems:'center', gap:'5px'}}><FiBarChart2/> Competitor Density</span>
                  <div style={{fontSize: '1.2rem', fontWeight: 'bold', marginTop: '5px'}}>{validationData.final_decision.competitor_density}</div>
                </div>
                <div className="bento-card glass" style={{gridColumn: 'span 3', padding: '15px'}}>
                  <span style={{color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems:'center', gap:'5px'}}><FiAlertCircle/> Risk Level</span>
                  <div style={{fontSize: '1.2rem', fontWeight: 'bold', marginTop: '5px', color: validationData.final_decision.risk_level.toLowerCase().includes('high') ? '#ef4444' : '#10b981'}}>{validationData.final_decision.risk_level}</div>
                </div>
              </div>

              {/* INSIGHTS PANEL */}
              <div className="insights-panel glass">
                <h3 style={{marginBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px'}}><FiLayers className="inline-icon"/> Agent Action Logs</h3>
                <div style={{display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '300px', overflowY: 'auto', paddingRight: '10px'}}>
                  <div className="agent-msg" style={{background: 'rgba(56, 189, 248, 0.1)', padding: '15px', borderRadius: '8px'}}>
                    <strong>Idea Agent:</strong> <ReactMarkdown>{validationData.idea_agent_output}</ReactMarkdown>
                  </div>
                  <div className="agent-msg" style={{background: 'rgba(168, 85, 247, 0.1)', padding: '15px', borderRadius: '8px'}}>
                    <strong>Market Agent:</strong> <ReactMarkdown>{validationData.market_agent_output}</ReactMarkdown>
                  </div>
                  <div className="agent-msg" style={{background: 'rgba(234, 179, 8, 0.1)', padding: '15px', borderRadius: '8px'}}>
                    <strong>Strategy Agent:</strong> <ReactMarkdown>{validationData.strategy_agent_output}</ReactMarkdown>
                  </div>
                  <div className="agent-msg" style={{background: 'rgba(34, 197, 94, 0.1)', padding: '15px', borderRadius: '8px'}}>
                    <strong>Finance Agent:</strong> <ReactMarkdown>{validationData.finance_agent_output}</ReactMarkdown>
                  </div>
                </div>
              </div>

              <div style={{display: 'flex', gap: '15px', marginTop: '30px', justifyContent: 'flex-end'}}>
                <button className="btn btn-ghost" onClick={() => setActiveStep(0)}>Reject & Start Over</button>
                <button className="btn btn-primary glass-btn hover-3d" onClick={handleNextToNames}>Proceed to Setup <FiArrowRight className="inline-icon"/></button>
              </div>
            </motion.div>
          )}

          {activeStep === 2 && !loading && (
            <motion.div className="form-workspace glass glow-box name-selector" initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}}>
              <div className="workspace-header">
                <h2>Phase 2: Brand Identity</h2>
                <p>Select a perfect name for your startup.</p>
              </div>
              <div className="name-options">
                {suggestedNames.map((name, i) => (
                  <button key={i} className="name-card glass hover-3d" onClick={() => handleSelectName(name)}>
                    <h3>{name}</h3>
                  </button>
                ))}
              </div>
              <button className="btn btn-ghost" onClick={() => setActiveStep(1)}>Back to Validation</button>
            </motion.div>
          )}

          {activeStep === 3 && !loading && (
            <motion.div className="form-workspace glass glow-box theme-selector" initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}}>
              <div className="workspace-header">
                <h2>Phase 3: Brand Theme</h2>
                <p>How should {formData.startupName} feel to customers?</p>
              </div>
              <form onSubmit={handleGenerate}>
                <div className="input-group">
                  <label>Select Aesthetic</label>
                  <div className="input-wrapper">
                    <select name="brandTheme" value={formData.brandTheme} onChange={handleInputChange}>
                      <option value="Modern & Minimalist">Modern & Minimalist</option>
                      <option value="Fiery & Bold">Fiery & Bold</option>
                      <option value="Calm & Cozy">Calm & Cozy</option>
                      <option value="Corporate & Professional">Corporate & Professional</option>
                      <option value="Playful & Creative">Playful & Creative</option>
                    </select>
                  </div>
                </div>
                <div style={{display: 'flex', gap: '15px', marginTop: '30px'}}>
                  <button type="button" className="btn btn-ghost" onClick={() => setActiveStep(2)}>Back</button>
                  <button type="submit" className="btn btn-primary btn-full glass-btn hover-3d">
                    Generate Startup <FaRocket className="inline-icon"/>
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {loading && activeStep === 0 && (
            <LiveDebateLoading />
          )}

          {loading && activeStep !== 0 && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} style={{textAlign: "center", padding: "60px 20px", display: "flex", flexDirection: "column", alignItems: "center"}}>
               <div className="visual-core" style={{width: "120px", height: "120px", margin: "0 auto 30px"}}>
                  <div className="core-icon" style={{fontSize: "40px", color: "var(--primary-color)"}}><FiCpu /></div>
                  <div className="core-ring core-ring-1" style={{borderColor: "var(--primary-color)"}}></div>
                  <div className="core-ring core-ring-2" style={{borderColor: "var(--secondary-color)", width: "130%", height: "130%"}}></div>
                  <div className="core-ring core-ring-1" style={{borderColor: "var(--accent-color)", width: "160%", height: "160%", animation: "spinAxis2 10s linear infinite reverse"}}></div>
               </div>
               <h3 className="text-gradient" style={{fontSize: "2rem"}}>Synthesizing Intelligence...</h3>
               <p style={{opacity: 0.8, fontSize: "1.1rem"}}>Please wait while our models assemble your assets.</p>
            </motion.div>
          )}

          {activeStep === 20 && startupData && !loading && (
            <motion.div className="output-workspace" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}}>
              <div className="output-header glass glow-box">
                <div>
                  <h2 className="text-gradient" style={{margin: '0 0 5px 0', fontSize:'2.2rem'}}>{startupData.name}</h2>
                  <p style={{opacity: 0.8, margin: 0}}>{startupData.industry} • {startupData.theme}</p>
                </div>
                <button onClick={downloadPPT} className="btn btn-primary btn-large hover-3d glass-btn">
                  <FiDownload className="inline-icon" /> Pitch Deck
                </button>
              </div>

              {/* TABS MENU */}
              <div className="dashboard-tabs">
                <button className={`tab-btn ${activeTab === 'pitch' ? 'active' : ''}`} onClick={() => handleTabChange('pitch')}>Pitch & Strategy</button>
                <button className={`tab-btn ${activeTab === 'mvp' ? 'active' : ''}`} onClick={() => handleTabChange('mvp')}>MVP Preview</button>
                <button className={`tab-btn ${activeTab === 'team' ? 'active' : ''}`} onClick={() => handleTabChange('team')}>Team Simulation</button>
                <button className={`tab-btn ${activeTab === 'investor' ? 'active' : ''}`} onClick={() => handleTabChange('investor')}>Investor Mode</button>
                <button className={`tab-btn ${activeTab === 'roadmap' ? 'active' : ''}`} onClick={() => handleTabChange('roadmap')}>Execution Roadmap</button>
              </div>

              {/* EXECUTING ACTION LOADER */}
              {isActionLoading && activeTab !== 'pitch' && (
                <motion.div 
                  initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}}
                  style={{textAlign: 'center', padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}
                >
                  <div className="visual-core" style={{width: '100px', height: '100px', margin: '0 auto 20px'}}>
                    <div className="core-icon" style={{fontSize: '30px'}}><FiActivity /></div>
                    <div className="core-ring core-ring-1"></div>
                    <div className="core-ring core-ring-2"></div>
                  </div>
                  <h3 className="text-gradient" style={{fontSize: '1.8rem'}}>Executing AI Protocol...</h3>
                  <p style={{opacity: 0.7, maxWidth: '400px', marginBottom: '30px'}}>
                    Synthesizing real-time algorithms, writing customized mockups, and drafting intelligence logic to formulate your next milestone.
                  </p>
                  
                  <div className="startup-facts-box glass" style={{padding: '20px 30px', borderRadius: '15px', maxWidth: '600px', border: '1px solid var(--glass-border)', boxShadow: '0 10px 30px rgba(0,0,0,0.1)'}}>
                    <p style={{fontSize: '0.8rem', color: 'var(--primary-color)', marginBottom: '8px', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '2px'}}>✨ Silicon Valley Fact</p>
                    <motion.div 
                      key={currentFactIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 }}
                      style={{fontSize: '1.1rem', fontStyle: 'italic', fontWeight: '500', color: '#fff'}}
                    >
                      "{startupFacts[currentFactIndex]}"
                    </motion.div>
                  </div>
                </motion.div>
              )}

              {/* PITCH & STRATEGY TAB */}
              {activeTab === 'pitch' && (
                <motion.div className="output-stack" initial={{opacity:0, y:10}} animate={{opacity:1, y:0}}>
                  
                  {/* IDEA */}
                  <div className="output-section glass">
                    <h3><FiZap className="section-icon" /> Executive Summary & Idea</h3>
                    <div className="markdown-content" style={{fontSize: '1.2rem', lineHeight: '1.8'}}><ReactMarkdown>{startupData.idea}</ReactMarkdown></div>
                  </div>

                  {/* MARKET INSIGHTS */}
                  <div className="output-section glass">
                    <h3><FiMonitor className="section-icon" /> Market Insights & Design Focus</h3>
                    {(() => {
                      const marketJson = safeParseJSON(startupData.market);
                      if (marketJson && marketJson.demand) {
                        return (
                          <div className="rich-grid">
                            <div className="rich-card hover-3d">
                              <h4 style={{display:'flex', alignItems:'center', gap:'8px'}}><FiTrendingUp style={{color:'var(--primary-color)'}}/> Market Demand</h4>
                              <p>{marketJson.demand}</p>
                            </div>
                            <div className="rich-card hover-3d">
                              <h4 style={{display:'flex', alignItems:'center', gap:'8px'}}><FiCrosshair style={{color:'var(--accent-color)'}}/> Target Audience</h4>
                              <p>{marketJson.target_audience}</p>
                            </div>
                            <div className="rich-card hover-3d">
                              <h4 style={{display:'flex', alignItems:'center', gap:'8px'}}><FiStar style={{color:'var(--secondary-color)'}}/> Growth Opportunities</h4>
                              <p>{marketJson.growth_opportunities}</p>
                            </div>
                            <div className="rich-card emphasize-card hover-3d">
                              <h4 style={{display:'flex', alignItems:'center', gap:'8px'}}><FiMonitor style={{color:'#fff'}}/> UI/UX & Design Validation</h4>
                              <p>{marketJson.ui_ux_focus}</p>
                            </div>
                          </div>
                        );
                      }
                      return <div className="markdown-content"><ReactMarkdown>{startupData.market}</ReactMarkdown></div>;
                    })()}
                  </div>

                  {/* COMPETITORS */}
                  <div className="output-section glass">
                    <h3><FiShield className="section-icon" /> Competitor Landscape</h3>
                    {(() => {
                      const compJson = safeParseJSON(startupData.competitors);
                      if (Array.isArray(compJson) && compJson.length > 0) {
                        return (
                          <div className="competitor-grid">
                            {compJson.map((comp, idx) => (
                              <div key={idx} className="competitor-card hover-3d">
                                <h4>{comp.name || "Competitor"}</h4>
                                <div className="comp-detail"><strong style={{color:'#10b981'}}>Strength:</strong> {comp.strength}</div>
                                <div className="comp-detail"><strong style={{color:'#ef4444'}}>Weakness:</strong> {comp.weakness}</div>
                                <div className="comp-detail"><strong style={{color:'#3b82f6'}}>Our Edge:</strong> {comp.differentiation}</div>
                              </div>
                            ))}
                          </div>
                        );
                      }
                      return <div className="markdown-content"><ReactMarkdown>{startupData.competitors}</ReactMarkdown></div>;
                    })()}
                  </div>

                  {/* BRANDING */}
                  <div className="output-section glass">
                    <h3><FiLayers className="section-icon" /> Brand Identity</h3>
                    {(() => {
                      const brandJson = safeParseJSON(startupData.branding);
                      if (brandJson && brandJson.colors) {
                        return (
                          <div className="brand-layout">
                            <div className="brand-info">
                              <h4 style={{fontSize: '2rem', margin: '0 0 10px 0', color: brandJson.colors[0] || 'var(--primary-color)'}}>{brandJson.brand_name || startupData.name}</h4>
                              <p style={{fontSize: '1.2rem', fontStyle: 'italic', opacity: 0.8}}>{brandJson.tagline}</p>
                              
                              <div className="brand-typography" style={{marginTop: '20px'}}>
                                <strong>Suggested Typography:</strong> <span style={{ fontFamily: brandJson.typography }}>{brandJson.typography}</span>
                              </div>
                              <div className="brand-typography" style={{marginTop: '10px'}}>
                                <strong>Logo Concept:</strong> {brandJson.logo_idea}
                              </div>
                            </div>
                            
                            <div className="brand-visuals">
                              <div><strong>Brand Colors</strong></div>
                              <div className="color-swatch-container">
                                {brandJson.colors.map((color, idx) => (
                                  <div key={idx} className="color-swatch-wrapper">
                                    <div className="color-swatch hover-3d" style={{backgroundColor: color}}></div>
                                    <span className="color-label">{color}</span>
                                  </div>
                                ))}
                              </div>
                              <div className="logo-preview-box hover-3d" style={{
                                marginTop: '20px', 
                                background: `linear-gradient(135deg, ${brandJson.colors[0]}, ${brandJson.colors[1] || '#000'})`,
                                color: brandJson.colors[2] || '#fff'
                              }}>
                                <div className="logo-icon-placeholder">{brandJson.brand_name ? brandJson.brand_name[0] : "L"}</div>
                                <div className="logo-preview-text">Generative Logo Preview</div>
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return <div className="markdown-content"><ReactMarkdown>{startupData.branding}</ReactMarkdown></div>;
                    })()}
                  </div>
                  
                  {/* STRATEGY */}
                  <div className="output-section glass">
                    <h3><FiActivity className="section-icon" /> Growth Strategy</h3>
                    {(() => {
                      const mktJson = safeParseJSON(startupData.marketing);
                      if (mktJson && mktJson.channels) {
                        return (
                          <div className="strategy-layout">
                            <div className="strategy-card hover-3d" style={{borderColor: 'rgba(59,130,246,0.5)'}}>
                              <h4>📣 Channels</h4>
                              <div style={{display:'flex', gap:'10px', flexWrap:'wrap'}}>
                                {mktJson.channels.map((ch, i) => <span key={i} className="chip">{ch}</span>)}
                              </div>
                            </div>
                            <div className="strategy-card hover-3d" style={{borderColor: 'rgba(16,185,129,0.5)'}}>
                              <h4>🚀 Growth Strategy</h4>
                              <p>{mktJson.growth_strategy}</p>
                            </div>
                            <div className="strategy-card hover-3d" style={{borderColor: 'rgba(239,68,68,0.5)'}}>
                              <h4>🌍 Launch Plan</h4>
                              <p>{mktJson.launch_plan}</p>
                            </div>
                          </div>
                        );
                      }
                      return <div className="markdown-content"><ReactMarkdown>{startupData.marketing}</ReactMarkdown></div>;
                    })()}
                  </div>

                  {/* PITCH OUTLINE */}
                  <div className="output-section glass">
                    <h3><FiGlobe className="section-icon" /> Pitch Presentation Outline</h3>
                    <div className="markdown-content"><ReactMarkdown>{startupData.pitch}</ReactMarkdown></div>
                  </div>
                </motion.div>
              )}

              {/* MVP PREVIEW TAB */}
              {activeTab === 'mvp' && !isActionLoading && mvpHtml && (
                 <motion.div className="mvp-tab" initial={{opacity:0, y:10}} animate={{opacity:1, y:0}}>
                   <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '20px'}}>
                     <h3>Generated HTML/Tailwind MVP</h3>
                     <button className="btn btn-ghost" onClick={() => {
                        const blob = new Blob([mvpHtml], { type: 'text/html' });
                        const url = URL.createObjectURL(blob);
                        window.open(url, '_blank');
                     }}>Open Live Preview</button>
                   </div>
                   <div className="mvp-preview-container">
                      <iframe srcDoc={mvpHtml} title="MVP Preview" sandbox="allow-scripts allow-same-origin" />
                   </div>
                 </motion.div>
              )}

              {/* TEAM SIMULATION TAB */}
              {activeTab === 'team' && (
                <motion.div className="team-tab" initial={{opacity:0, y:10}} animate={{opacity:1, y:0}}>
                  <div style={{display: 'flex', gap: '20px', marginBottom: '20px'}}>
                    <select className="onboarding-select" style={{width: '200px'}} value={teamRole} onChange={(e) => setTeamRole(e.target.value)}>
                      <option value="CEO">CEO 👔</option>
                      <option value="CTO">CTO 💻</option>
                      <option value="Marketing Director">Marketing 📈</option>
                    </select>
                    <button className="btn btn-ghost" onClick={() => setTeamChat([])}>Clear Chat</button>
                  </div>
                  
                  <div className="team-chat-container">
                    <div className="chat-history">
                      {teamChat.length === 0 && <p style={{opacity:0.5, textAlign:'center', marginTop:'50px'}}>Send a message to start conceptualizing with your AI {teamRole}.</p>}
                      {teamChat.map((msg, i) => (
                        <div key={i} className={`chat-msg ${msg.sender === 'Founder' ? 'founder' : 'agent'}`}>
                          {msg.sender === 'Founder' ? (
                            <>
                              <strong>Founder:</strong>
                              <div style={{marginTop: '5px'}}><ReactMarkdown>{msg.text}</ReactMarkdown></div>
                            </>
                          ) : (
                            <>
                              <div className="agent-avatar">{msg.sender === 'CEO' ? '👔' : msg.sender === 'CTO' ? '💻' : '📈'}</div>
                              <div>
                                <strong style={{color:'var(--primary-color)'}}>{msg.sender}:</strong>
                                <div style={{marginTop: '5px'}}><ReactMarkdown>{msg.text}</ReactMarkdown></div>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                    <form className="chat-input-area" onSubmit={handleTeamChat}>
                      <input type="text" placeholder={`Ask the ${teamRole}...`} value={chatInput} onChange={e => setChatInput(e.target.value)} disabled={isActionLoading} />
                      <button type="submit" className="btn btn-primary" disabled={isActionLoading}>Send</button>
                    </form>
                  </div>
                </motion.div>
              )}

              {/* INVESTOR MODE TAB */}
              {activeTab === 'investor' && (
                <motion.div className="investor-tab" initial={{opacity:0, y:10}} animate={{opacity:1, y:0}}>
                  {!investorResult ? (
                    <div className="team-chat-container" style={{height: '650px'}}>
                      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)'}}>
                         <div>
                           <h3 style={{margin:0}}>Pitch to the AI Investor 🏦</h3>
                           <p style={{margin:0, opacity:0.6}}>Chat to pitch your idea. When ready, ask for a verdict.</p>
                         </div>
                         <button className="btn btn-primary glass-btn hover-3d" onClick={handleInvestorEvaluate} disabled={isActionLoading || investorChat.length===0}>
                           Get Final Verdict <FiZap className="inline-icon"/>
                         </button>
                      </div>

                      <div className="chat-history">
                        {investorChat.length === 0 && (
                          <div className="chat-msg agent" style={{marginTop:'20px', maxWidth:'100%'}}>
                            <div className="agent-avatar">🏦</div>
                            <div>
                               <strong style={{color:'var(--primary-color)'}}>Silicon Valley Investor:</strong>
                               <p>I've seen a thousand decks today. Why should I care about {startupData.name}? Pitch me.</p>
                            </div>
                          </div>
                        )}
                        {investorChat.map((msg, i) => (
                          <div key={i} className={`chat-msg ${msg.sender === 'Founder' ? 'founder' : 'agent'}`}>
                            {msg.sender === 'Founder' ? (
                              <>
                                <strong>Founder:</strong>
                                <div style={{marginTop: '5px'}}><ReactMarkdown>{msg.text}</ReactMarkdown></div>
                              </>
                            ) : (
                              <>
                                <div className="agent-avatar">🏦</div>
                                <div>
                                  <strong style={{color:'var(--primary-color)'}}>{msg.sender}:</strong>
                                  <div style={{marginTop: '5px'}}><ReactMarkdown>{msg.text}</ReactMarkdown></div>
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                      <form className="chat-input-area" onSubmit={handleInvestorChat}>
                        <input type="text" placeholder="Pitch your unfair advantage..." value={investorInput} onChange={e => setInvestorInput(e.target.value)} disabled={isActionLoading} />
                        <button type="submit" className="btn btn-primary" disabled={isActionLoading}>Send</button>
                      </form>
                    </div>
                  ) : (
                    <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="investor-result glass" style={{padding: '30px', borderRadius: '20px'}}>
                      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: '20px'}}>
                        <h3 style={{margin:0}}>Investor Verdict</h3>
                        <div style={{fontSize: '2.5rem', fontWeight: 'bold', color: investorResult.investable_score > 70 ? '#10b981' : '#ef4444'}}>
                          {investorResult.investable_score}/100
                        </div>
                      </div>
                      <p style={{fontSize:'1.2rem', lineHeight:'1.6'}}>"{investorResult.feedback}"</p>
                      <div style={{display:'flex', gap:'30px', marginTop: '30px', flexWrap:'wrap'}}>
                        <div style={{flex:'1 1 300px', background:'rgba(239,68,68,0.1)', padding:'20px', borderRadius:'15px', border:'1px solid rgba(239,68,68,0.3)'}}>
                          <h4 style={{color: '#ef4444', margin:'0 0 15px 0'}}><FiShield className="inline-icon"/> Red Flags</h4>
                          <ul style={{margin:0, paddingLeft:'20px'}}>{investorResult.red_flags.map((rf, i) => <li key={i} style={{marginBottom:'8px'}}>{rf}</li>)}</ul>
                        </div>
                        <div style={{flex:'1 1 300px', background:'rgba(16,185,129,0.1)', padding:'20px', borderRadius:'15px', border:'1px solid rgba(16,185,129,0.3)'}}>
                          <h4 style={{color: '#10b981', margin:'0 0 15px 0'}}><FiActivity className="inline-icon"/> Improvement Tips</h4>
                          <ul style={{margin:0, paddingLeft:'20px'}}>{investorResult.tips.map((tip, i) => <li key={i} style={{marginBottom:'8px'}}>{tip}</li>)}</ul>
                        </div>
                      </div>
                      <div style={{textAlign:'center', marginTop:'30px'}}>
                        <button className="btn btn-ghost" onClick={() => { setInvestorResult(null); setInvestorChat([]); }}>Pitch Again</button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* ROADMAP TAB */}
              {activeTab === 'roadmap' && (
                <motion.div className="roadmap-tab" initial={{opacity:0, y:10}} animate={{opacity:1, y:0}}>
                  <div className="glass" style={{padding: '30px', borderRadius: '20px'}}>
                    <h3 style={{marginTop: 0, marginBottom: '10px'}}><FiCalendar className="inline-icon"/> 14-Day MVP Execution Plan</h3>
                    <p style={{marginBottom: '30px', opacity:0.8}}>Your technical and business milestones sequence.</p>
                    
                    {!isActionLoading && roadmapData && roadmapData.length > 0 ? (
                      <div className="roadmap-timeline">
                        {roadmapData.map((day, i) => (
                          <div key={i} className="roadmap-item glass hover-3d">
                            <div className="roadmap-day" style={{color: 'var(--primary-color)'}}>Day {day.day}</div>
                            <div className="roadmap-content">
                              <h4 style={{margin: '0 0 5px 0', fontSize: '1.2rem'}}>{day.task}</h4>
                              <p style={{margin: 0, opacity: 0.8}}>{day.details}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      isActionLoading ? <div className="loading-pulse">Generating your custom roadmap...</div> : <p>Click Generate Roadmap to create your execution path.</p>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
