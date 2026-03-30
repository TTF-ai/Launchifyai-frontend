import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FiZap, FiCpu, FiMonitor, FiLayout, FiArrowRight, FiUser, 
  FiActivity, FiTrendingUp, FiSettings, FiLogOut, FiGlobe, FiShield, FiMenu, FiX 
} from 'react-icons/fi';
import { FaRocket } from 'react-icons/fa';
import './Home.css';

function Home() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({});
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const savedProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    setProfile(savedProfile);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const userName = profile.name ? profile.name.split(' ')[0] : 'Founder';

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="home-dashboard-page dark">
      {/* Animated Background */}
      <div className="animated-bg">
        <div className="glow-sphere sphere-1"></div>
        <div className="glow-sphere sphere-2"></div>
        <div className="network-grid"></div>
      </div>
      
      {/* NAVBAR */}
      <nav className="home-nav glass glow-box">
        <div className="nav-logo">
          <FaRocket className="logo-icon text-gradient" />
          <span>LaunchifyAI</span>
        </div>
        
        <div className="nav-actions desktop-only">
           <div className="user-greeting">
             <FiUser className="inline-icon" /> {userName}
           </div>
           <button onClick={() => navigate('/settings')} className="icon-btn hover-3d" title="Settings"><FiSettings /></button>
           <button onClick={handleLogout} className="btn btn-ghost btn-sm hover-3d" style={{marginLeft: "10px"}}>
             <FiLogOut className="inline-icon" /> Logout
           </button>
        </div>

        <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <FiX /> : <FiMenu />}
        </button>
      </nav>

      {/* MOBILE MENU */}
      {isMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="mobile-menu glass"
        >
          <div className="mobile-actions">
            <button onClick={() => navigate('/settings')} className="btn btn-ghost btn-full">Settings</button>
            <button onClick={handleLogout} className="btn btn-ghost danger-btn btn-full">Logout</button>
          </div>
        </motion.div>
      )}

      {/* HERO SECTION */}
      <section className="home-hero">
        <motion.div 
          className="home-hero-content"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="hero-title">
            {getGreeting()}, <span className="text-gradient">{userName}</span>!
          </h1>
          <p className="hero-subtitle">
            Welcome back to your intelligent startup studio. What are we building today?
          </p>

          <div className="pipeline-action-wrapper" onClick={() => navigate('/dashboard')}>
            <div className="massive-pipeline-card glass hover-3d-card pulse-glow-border">
              <div className="pipeline-visual-core">
                <FiCpu className="core-icon-large" />
                <div className="core-ring core-ring-1"></div>
                <div className="core-ring core-ring-2"></div>
              </div>
              <div className="pipeline-text-content">
                <h2>The Full Pipeline Engine</h2>
                <p>Launch an entire startup from scratch. Our multi-agent AI will debate your idea, map your market, build your brand, and generate your investor pitch deck.</p>
                <div className="pipeline-cta">
                  Start Building <FiArrowRight className="inline-icon" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* LIVE NEWS / INSIGHTS SECTION */}
      <section className="home-section">
        <div className="section-header-left">
          <h2><FiActivity className="inline-icon text-gradient" /> Live Market Pulse</h2>
          <p>Real-time insights and startup trends curated for you.</p>
        </div>

        <motion.div 
          className="news-grid"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
        >
          <motion.div variants={itemVariants} className="news-card glass hover-3d">
            <div className="news-badge live-badge">LIVE TREND</div>
            <div className="news-icon" style={{color: 'var(--primary-color)'}}><FiTrendingUp /></div>
            <h3>Vertical SaaS Boom</h3>
            <p>Industry-specific AI agents are currently experiencing a 300% surge in early-stage seed funding compared to last quarter.</p>
          </motion.div>

          <motion.div variants={itemVariants} className="news-card glass hover-3d">
            <div className="news-badge alert-badge">MARKET SHIFT</div>
            <div className="news-icon" style={{color: 'var(--accent-color)'}}><FiGlobe /></div>
            <h3>Remote Dev Environments</h3>
            <p>Developer tool startups are shifting focus towards serverless edge-computing platforms. A massive gap exists in specialized IDE extensions.</p>
          </motion.div>

          <motion.div variants={itemVariants} className="news-card glass hover-3d">
            <div className="news-badge insight-badge">AI INSIGHT</div>
            <div className="news-icon" style={{color: 'var(--secondary-color)'}}><FiMonitor /></div>
            <h3>Micro-Agents Over LLMs</h3>
            <p>Founders are pivoting heavily towards specialized multi-agent communication networks rather than relying on monolithic LLM prompts.</p>
          </motion.div>
        </motion.div>
      </section>

      {/* PRODUCT EXPLANATION SECTION */}
      <section className="home-section">
        <div className="product-explain-container glass glow-box">
          <div className="explain-content">
            <h2>How Launchify Works Behind the Scenes</h2>
            <p className="explain-desc">
              When you click the "Full Pipeline" engine, Launchify deploys a simulated board of directors. Instead of standard text generation, we use specialized intelligent nodes:
            </p>
            <ul className="explain-list">
              <li>
                <span className="explain-icon"><FiShield /></span>
                <div>
                  <strong>Market Agent:</strong> Cross-references competitors and seeks differentiation.
                </div>
              </li>
              <li>
                <span className="explain-icon"><FiLayout /></span>
                <div>
                  <strong>Brand Agent:</strong> Architects visual identities, palettes, and naming conventions.
                </div>
              </li>
              <li>
                <span className="explain-icon"><FiZap /></span>
                <div>
                  <strong>Strategy Agent:</strong> Compiles viability scores, GTM strategies, and pitch logic.
                </div>
              </li>
            </ul>
          </div>
          <div className="explain-visual desktop-only">
             <div className="visual-block glass hover-3d">
                <FiCpu size={50} color="var(--primary-color)" />
                <h4>Neural Orchestration</h4>
                <p>Your ideas are refined dynamically.</p>
             </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="home-footer glass">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="nav-logo">
              <FaRocket className="logo-icon text-gradient" />
              <span>LaunchifyAI</span>
            </div>
            <p>Empowering native founders.</p>
          </div>
          <div className="footer-links">
            <a href="#support">Support</a>
            <a href="#docs">Documentation</a>
            <a href="#updates">Latest Updates</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
