import React from 'react';
import './TripCard.css';

const TripCard = ({ trip }) => {
  const getStatusColor = (status) => {
    const colors = {
      active: '#10b981',
      completed: '#6366f1',
      cancelled: '#ef4444',
      pending: '#94a3b8'
    };
    return colors[status] || colors.pending;
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return '#10b981';
    if (progress >= 50) return '#6366f1';
    if (progress >= 25) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="trip-card" style={{ '--status-color': getStatusColor(trip.status) }}>
   
      <div className="trip-card-header">
        <div className="trip-title-section">
          <div className="vehicle-badge">
            <span className="vehicle-icon">🚛</span>
            <span className="vehicle-id">{trip.vehicle_id}</span>
          </div>
          <div className="trip-id">{trip.trip_id}</div>
        </div>
        <span className={`status-badge status-${trip.status}`}>
          {trip.status}
        </span>
      </div>

     
      <div className="route-section">
        <div className="route-point">
          <span className="route-icon origin">📍</span>
          <span className="route-text">{trip.metadata?.origin || 'Origin'}</span>
        </div>
        <div className="route-line">
          <div className="route-progress" style={{ width: `${trip.currentProgress}%` }}></div>
        </div>
        <div className="route-point">
          <span className="route-icon destination">🎯</span>
          <span className="route-text">{trip.metadata?.destination || 'Destination'}</span>
        </div>
      </div>

    
      <div className="progress-section">
        <div className="progress-header">
          <span className="progress-label">Progress</span>
          <span className="progress-percentage">{trip.currentProgress.toFixed(1)}%</span>
        </div>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ 
              width: `${Math.min(trip.currentProgress, 100)}%`,
              background: `linear-gradient(90deg, ${getProgressColor(trip.currentProgress)} 0%, ${getProgressColor(trip.currentProgress)}99 100%)`
            }}
          >
            <div className="progress-shine"></div>
          </div>
        </div>
        <div className="progress-stats">
          <span className="progress-stat">
            <span className="stat-icon">📊</span>
            {trip.eventsProcessed} events
          </span>
          <span className="progress-stat">
            <span className="stat-icon">⏱️</span>
            {((trip.metadata?.total_distance || 0) * (100 - trip.currentProgress) / 100 / Math.max(trip.currentSpeed, 1)).toFixed(1)}h ETA
          </span>
        </div>
      </div>

    
      <div className="trip-stats-grid">
        <div className="stat-box">
          <div className="stat-icon-wrapper speed">
            <span>⚡</span>
          </div>
          <div className="stat-content">
            <div className="stat-value">{trip.currentSpeed.toFixed(0)}</div>
            <div className="stat-label">mph</div>
          </div>
        </div>

        <div className="stat-box">
          <div className="stat-icon-wrapper fuel">
            <span>⛽</span>
          </div>
          <div className="stat-content">
            <div className="stat-value">{trip.currentFuel.toFixed(0)}</div>
            <div className="stat-label">fuel %</div>
          </div>
        </div>

        <div className="stat-box">
          <div className="stat-icon-wrapper distance">
            <span>🛣️</span>
          </div>
          <div className="stat-content">
            <div className="stat-value">{(trip.metadata?.total_distance || 0).toFixed(0)}</div>
            <div className="stat-label">miles</div>
          </div>
        </div>

        <div className="stat-box">
          <div className="stat-icon-wrapper remaining">
            <span>📍</span>
          </div>
          <div className="stat-content">
            <div className="stat-value">
              {((trip.metadata?.total_distance || 0) * (100 - trip.currentProgress) / 100).toFixed(0)}
            </div>
            <div className="stat-label">left</div>
          </div>
        </div>
      </div>

      
      {trip.alerts && trip.alerts.length > 0 && (
        <div className="alerts-section">
          <div className="alerts-header">
            <span className="alerts-icon">⚠️</span>
            <span className="alerts-title">Active Alerts</span>
            <span className="alerts-count">{trip.alerts.length}</span>
          </div>
          <div className="alerts-list">
            {trip.alerts.map((alert, idx) => (
              <div key={idx} className={`alert-item alert-${alert.type}`}>
                <span className="alert-icon">{alert.icon}</span>
                <span className="alert-message">{alert.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="trip-card-footer">
        <button className="action-btn">
          <span>📊</span>
          View Details
        </button>
        <button className="action-btn secondary">
          <span>📍</span>
          Track
        </button>
      </div>
    </div>
  );
};

export default TripCard;