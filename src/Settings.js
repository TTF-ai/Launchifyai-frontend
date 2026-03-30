import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiLogOut, FiUser, FiArrowLeft, FiSettings, FiBell, FiShield, FiCreditCard } from 'react-icons/fi';
import './Settings.css';

function Settings() {
  const navigate = useNavigate();
  const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="settings-page dark">
      <div className="animated-bg">
        <div className="glow-sphere sphere-1"></div>
        <div className="glow-sphere sphere-2"></div>
      </div>
      
      <motion.div 
        className="settings-container glass glow-box"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="settings-header">
          <button className="icon-btn back-btn hover-3d" onClick={() => navigate('/dashboard')}><FiArrowLeft /></button>
          <h2><FiSettings className="inline-icon text-gradient" /> Settings & Profile</h2>
          <div style={{width: '40px'}}></div>
        </div>

        <motion.div 
          className="settings-content"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {/* Profile Section */}
          <motion.div variants={itemVariants} className="settings-section">
            <h3 className="section-subtitle">Profile Information</h3>
            <div className="settings-card glass hover-3d-card">
              <div className="profile-row">
                <div className="profile-avatar icon-3d"><FiUser size={40} /></div>
                <div className="profile-details">
                  <h4>{userProfile.name || 'Founder'}</h4>
                  <p className="text-secondary">{userProfile.role || 'Entrepreneur'} • {userProfile.experienceLevel || 'Visionary'}</p>
                </div>
                <button className="btn btn-outline glass-btn ml-auto">Edit Profile</button>
              </div>
            </div>
          </motion.div>

          {/* Preferences Section */}
          <motion.div variants={itemVariants} className="settings-section">
            <h3 className="section-subtitle">Preferences</h3>
            <div className="settings-grid">
              <div className="settings-card glass hover-3d-card flex-between">
                <div className="pref-info">
                  <FiBell className="pref-icon" />
                  <div>
                    <h4>Notifications</h4>
                    <p>Alerts for market insights & startup news</p>
                  </div>
                </div>
                <label className="switch">
                  <input type="checkbox" checked={notificationsEnabled} onChange={() => setNotificationsEnabled(!notificationsEnabled)} />
                  <span className="slider round"></span>
                </label>
              </div>

              <div className="settings-card glass hover-3d-card flex-between">
                <div className="pref-info">
                  <FiShield className="pref-icon" />
                  <div>
                    <h4>Privacy & Security</h4>
                    <p>Manage your data and active sessions</p>
                  </div>
                </div>
                <button className="btn btn-ghost">Manage</button>
              </div>
              
              <div className="settings-card glass hover-3d-card flex-between">
                <div className="pref-info">
                  <FiCreditCard className="pref-icon" />
                  <div>
                    <h4>Subscription</h4>
                    <p>Free Tier (Upgrade for unlimited PPTs)</p>
                  </div>
                </div>
                <button className="btn btn-primary glass-btn">Upgrade</button>
              </div>
            </div>
          </motion.div>

          {/* Account Section */}
          <motion.div variants={itemVariants} className="settings-section mt-auto">
            <h3 className="section-subtitle">Account Actions</h3>
            <div className="settings-card glass danger-zone flex-between">
              <div>
                <h4>Sign Out</h4>
                <p>Log out of your account on this device</p>
              </div>
              <button className="btn btn-ghost danger-btn hover-3d" onClick={handleLogout}>
                <FiLogOut className="inline-icon" /> Logout
              </button>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default Settings;
