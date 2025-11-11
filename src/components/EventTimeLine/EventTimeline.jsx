// components/EventTimeline/EventTimeline.jsx
import React, { useState, useEffect, useRef } from 'react';
import './EventTimeline.css';

const EventTimeline = ({ trips, currentSimulationTime, simulationStartTime }) => {
  const [recentEvents, setRecentEvents] = useState([]);
  const [filter, setFilter] = useState('all');
  const timelineRef = useRef(null);

  useEffect(() => {
    if (!simulationStartTime) return;

    const currentAbsoluteTime = simulationStartTime + currentSimulationTime;
    
    // Collect all events from all trips
    const allEvents = trips.flatMap(trip => 
      trip.events
        .filter(e => new Date(e.timestamp).getTime() <= currentAbsoluteTime)
        .map(e => ({
          ...e,
          trip_id: trip.trip_id,
          vehicle_id: trip.vehicle_id
        }))
    );

    // Sort by timestamp (most recent first) and take last 50
    const sorted = allEvents
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 50);

    setRecentEvents(sorted);

    // Auto-scroll to top for new events
    if (timelineRef.current) {
      timelineRef.current.scrollTop = 0;
    }
  }, [trips, currentSimulationTime, simulationStartTime]);

  const getEventIcon = (eventType) => {
    const icons = {
      'trip_started': '🚀',
      'trip_completed': '🏁',
      'trip_cancelled': '🚫',
      'location_ping': '📍',
      'overspeed_alert': '⚡',
      'harsh_braking': '🛑',
      'harsh_acceleration': '⚡',
      'maintenance_alert': '🔧',
      'fuel_alert': '⛽',
      'low_battery': '🔋',
      'default': '📊'
    };
    return icons[eventType] || icons.default;
  };

  const getEventColor = (eventType) => {
    const colors = {
      'trip_started': 'success',
      'trip_completed': 'success',
      'trip_cancelled': 'danger',
      'location_ping': 'info',
      'overspeed_alert': 'warning',
      'harsh_braking': 'warning',
      'harsh_acceleration': 'warning',
      'maintenance_alert': 'warning',
      'fuel_alert': 'danger',
      'low_battery': 'warning',
      'default': 'info'
    };
    return colors[eventType] || colors.default;
  };

  const formatEventDescription = (event) => {
    switch (event.event_type) {
      case 'trip_started':
        return `Started trip - ${event.raw?.planned_distance_km?.toFixed(0) || 0} km planned`;
      case 'location_ping':
        return `Moving at ${event.speed?.toFixed(0) || 0} km/h`;
      case 'overspeed_alert':
        return `Overspeeding detected - ${event.speed?.toFixed(0)} km/h`;
      case 'harsh_braking':
        return 'Harsh braking detected';
      case 'trip_completed':
        return 'Trip completed successfully';
      default:
        return event.description || event.event_type.replace(/_/g, ' ');
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const filteredEvents = filter === 'all' 
    ? recentEvents 
    : recentEvents.filter(e => {
        if (filter === 'alerts') {
          return e.event_type.includes('alert') || 
                 e.event_type.includes('harsh') || 
                 e.event_type === 'overspeed_alert' ||
                 e.raw?.overspeed;
        }
        if (filter === 'milestones') {
          return e.event_type.includes('trip_') && 
                 !e.event_type.includes('location');
        }
        return true;
      });

  const eventStats = {
    total: recentEvents.length,
    alerts: recentEvents.filter(e => 
      e.event_type.includes('alert') || 
      e.event_type.includes('harsh') ||
      e.raw?.overspeed
    ).length,
    milestones: recentEvents.filter(e => 
      e.event_type.includes('trip_') && 
      !e.event_type.includes('location')
    ).length
  };

  return (
    <div className="event-timeline">
      <div className="timeline-header">
        <div className="timeline-title-section">
          <h2 className="timeline-title">
            <span className="title-icon">⚡</span>
            Live Event Stream
          </h2>
          <span className="event-count">{filteredEvents.length} events</span>
        </div>
        
        <div className="timeline-filters">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            <span className="filter-icon">📊</span>
            All
            <span className="filter-count">{eventStats.total}</span>
          </button>
          <button 
            className={`filter-btn ${filter === 'alerts' ? 'active' : ''}`}
            onClick={() => setFilter('alerts')}
          >
            <span className="filter-icon">⚠️</span>
            Alerts
            <span className="filter-count">{eventStats.alerts}</span>
          </button>
          <button 
            className={`filter-btn ${filter === 'milestones' ? 'active' : ''}`}
            onClick={() => setFilter('milestones')}
          >
            <span className="filter-icon">🏁</span>
            Milestones
            <span className="filter-count">{eventStats.milestones}</span>
          </button>
        </div>
      </div>

      <div className="timeline-container" ref={timelineRef}>
        {filteredEvents.length === 0 ? (
          <div className="timeline-empty">
            <span className="empty-icon">📭</span>
            <p>No events to display</p>
            <span className="empty-hint">Events will appear as simulation progresses</span>
          </div>
        ) : (
          <div className="timeline-list">
            {filteredEvents.map((event, index) => (
              <div 
                key={`${event.event_id}-${index}`} 
                className={`timeline-event event-${getEventColor(event.event_type)}`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="event-indicator">
                  <span className="event-icon">{getEventIcon(event.event_type)}</span>
                  <div className="event-line"></div>
                </div>
                
                <div className="event-content">
                  <div className="event-header">
                    <div className="event-meta">
                      <span className="event-vehicle">{event.vehicle_id}</span>
                      <span className="event-separator">•</span>
                      <span className="event-time">{formatTime(event.timestamp)}</span>
                    </div>
                    <span className={`event-badge badge-${getEventColor(event.event_type)}`}>
                      {event.event_type.replace(/_/g, ' ')}
                    </span>
                  </div>
                  
                  <p className="event-description">
                    {formatEventDescription(event)}
                  </p>
                  
                  {event.location && (
                    <div className="event-details">
                      <span className="detail-item">
                        <span className="detail-icon">📍</span>
                        {event.location.lat?.toFixed(4)}, {event.location.lng?.toFixed(4)}
                      </span>
                      
                      {event.speed && event.speed > 0 && (
                        <span className="detail-item">
                          <span className="detail-icon">⚡</span>
                          {event.speed.toFixed(0)} km/h
                        </span>
                      )}
                      
                      {event.progress !== undefined && (
                        <span className="detail-item">
                          <span className="detail-icon">📊</span>
                          {event.progress.toFixed(1)}%
                        </span>
                      )}

                      {event.raw?.signal_quality && (
                        <span className="detail-item">
                          <span className="detail-icon">📶</span>
                          {event.raw.signal_quality}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live Indicator */}
      <div className="timeline-footer">
        <div className="live-indicator">
          <span className="live-dot"></span>
          <span className="live-text">Live</span>
        </div>
        <button className="export-btn">
          <span>📥</span>
          Export Log
        </button>
      </div>
    </div>
  );
};

export default EventTimeline;