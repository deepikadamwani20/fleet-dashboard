import React from 'react';
import './MetricsGrid.css';

const MetricsGrid = ({ metrics }) => {
  const metricsData = [
    {
      icon: '🚚',
      label: 'Active Trips',
      value: metrics.activeTrips,
      subtext: `${metrics.totalTrips} total`,
      color: '#6366f1',
      trend: '+12%'
    },
    {
      icon: '📊',
      label: 'Avg Progress',
      value: `${metrics.avgProgress.toFixed(0)}%`,
      subtext: `${metrics.trips80Plus} near completion`,
      color: '#8b5cf6',
      trend: '+8%'
    },
    {
      icon: '✅',
      label: 'Completed',
      value: metrics.completedTrips,
      subtext: `${metrics.cancelledTrips} cancelled`,
      color: '#10b981',
      trend: '+5%'
    },
    {
      icon: '⚠️',
      label: 'Active Alerts',
      value: metrics.totalAlerts,
      subtext: 'across fleet',
      color: '#f59e0b',
      trend: metrics.totalAlerts > 0 ? '⚠' : '✓'
    },
    {
      icon: '🛣️',
      label: 'Total Distance',
      value: `${(metrics.totalDistance / 1000).toFixed(1)}K`,
      subtext: 'miles covered',
      color: '#06b6d4',
      trend: '+15%'
    },
    {
      icon: '⚡',
      label: 'Avg Speed',
      value: `${metrics.avgSpeed.toFixed(0)}`,
      subtext: 'mph',
      color: '#ec4899',
      trend: '→'
    }
  ];

  return (
    <div className="metrics-grid">
      {metricsData.map((metric, index) => (
        <div 
          key={index} 
          className="metric-card"
          style={{ '--metric-color': metric.color }}
        >
          <div className="metric-header">
            <span className="metric-icon">{metric.icon}</span>
            <span className="metric-trend">{metric.trend}</span>
          </div>
          <div className="metric-body">
            <h3 className="metric-value">{metric.value}</h3>
            <p className="metric-label">{metric.label}</p>
            <p className="metric-subtext">{metric.subtext}</p>
          </div>
          <div className="metric-glow"></div>
        </div>
      ))}
    </div>
  );
};

export default MetricsGrid;