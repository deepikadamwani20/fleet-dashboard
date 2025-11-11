
import React from 'react';
import './Header.css';

const Header = ({ 
  isPlaying, 
  onPlayPause, 
  onReset, 
  speed, 
  onSpeedChange,
  currentTime,
  tripsCount 
}) => {
  return (
    <header className="header">
      <div className="header-content">
        
        <div className="header-brand">
          <div className="logo">
            <span className="logo-icon">🚛</span>
            <div className="logo-text">
              <h1>FleetTrack</h1>
              <p>Real-time Fleet Monitoring</p>
            </div>
          </div>
        </div>

       
        <div className="header-stats">
          <div className="stat-pill">
            <span className="stat-icon">📍</span>
            <span className="stat-value">{tripsCount}</span>
            <span className="stat-label">Active Routes</span>
          </div>
          <div className="stat-pill">
            <span className="stat-icon">⏱️</span>
            <span className="stat-value">{currentTime}</span>
            <span className="stat-label">Simulation Time</span>
          </div>
        </div>

       
        <div className="header-controls">
          
          <div className="speed-selector">
            <span className="control-label">Speed</span>
            <div className="speed-buttons">
              {[1, 5, 10, 50].map(s => (
                <button
                  key={s}
                  className={`speed-btn ${speed === s ? 'active' : ''}`}
                  onClick={() => onSpeedChange(s)}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>


          <div className="playback-controls">
            <button 
              className="control-btn primary"
              onClick={onPlayPause}
            >
              <span className="btn-icon">{isPlaying ? '⏸' : '▶'}</span>
              <span className="btn-text">{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button 
              className="control-btn secondary"
              onClick={onReset}
            >
              <span className="btn-icon">↻</span>
              <span className="btn-text">Reset</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;