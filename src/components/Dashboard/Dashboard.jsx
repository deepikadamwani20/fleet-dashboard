// components/Dashboard/Dashboard.jsx
import React, { useState, useEffect, useRef } from 'react';
import Header from '../Header/Header';
import MetricsGrid from '../MetricsGrid/MetricsGrid';
import ChartsSection from '../ChartsSection/ChartSection';
import TripCard from '../TripCard/TripCard';
import InsightsPanel from '../InsightsPanel/InsightsPanel';
import EventTimeline from '../EventTimeLine/EventTimeline';
import './Dashboard.css';

const Dashboard = () => {
  const [trips, setTrips] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [simulationStartTime, setSimulationStartTime] = useState(null);
  const [currentSimulationTime, setCurrentSimulationTime] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  
  const transformEventsToTrips = (eventsArray) => {
    
    const tripGroups = {};
    
    eventsArray.forEach(event => {
      const tripId = event.trip_id;
      if (!tripGroups[tripId]) {
        tripGroups[tripId] = [];
      }
      tripGroups[tripId].push(event);
    });

   
    return Object.entries(tripGroups).map(([tripId, events]) => {
     
      const sortedEvents = events.sort((a, b) => 
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );

      const firstEvent = sortedEvents[0];
      const lastEvent = sortedEvents[sortedEvents.length - 1];
      
     
      const tripStartEvent = sortedEvents.find(e => e.event_type === 'trip_started');
      const tripEndEvent = sortedEvents.find(e => e.event_type === 'trip_completed');

     
      const totalDistance = tripStartEvent?.planned_distance_km || 
                           lastEvent?.distance_travelled_km || 
                           0;

      return {
        trip_id: tripId,
        vehicle_id: firstEvent.vehicle_id,
        metadata: {
          origin: 'Origin', 
          destination: 'Destination',
          total_distance: totalDistance,
          status: tripEndEvent ? 'completed' : 'active'
        },
        events: sortedEvents.map(event => ({
          timestamp: event.timestamp,
          event_type: event.event_type,
          location: event.location,
          speed: event.movement?.speed_kmh || 0,
          fuel_level: 100 - (event.distance_travelled_km / totalDistance * 30) || 100, // Simulated fuel
          progress: totalDistance > 0 ? (event.distance_travelled_km / totalDistance * 100) : 0,
          distance: event.distance_travelled_km || 0,
          description: event.event_type.replace(/_/g, ' ').toUpperCase(),
         
          raw: event
        }))
      };
    });
  };

  
  useEffect(() => {
    const loadTripData = async () => {
      try {
        setLoading(true);
        const tripFiles = [
          'trip_1_cross_country.json',
          'trip_2_urban_dense.json',
          'trip_3_mountain_cancelled.json',
          'trip_4_southern_technical.json',
          'trip_5_regional_logistics.json'
        ];

        const loadedTrips = await Promise.all(
          tripFiles.map(async (file) => {
            try {
              const response = await fetch(`/trip-data/${file}`);
              if (!response.ok) {
                console.warn(`Failed to load ${file}: ${response.status}`);
                return null;
              }
              const data = await response.json();
              
              
              if (Array.isArray(data)) {
                console.log(`✅ Loaded ${file} with ${data.length} events (array format)`);
                return data; 
              } else if (data.events && Array.isArray(data.events)) {
                console.log(`✅ Loaded ${file} (object format)`);
                return [data]; 
              } else {
                console.error(`Invalid format in ${file}`);
                return null;
              }
            } catch (err) {
              console.error(`Error loading ${file}:`, err);
              return null;
            }
          })
        );

       
        const validData = loadedTrips.filter(data => data !== null);
        
        if (validData.length === 0) {
          throw new Error('No trip data could be loaded. Check console for details.');
        }

        
        const allEvents = validData.flat();
        
        
        const transformedTrips = transformEventsToTrips(allEvents);
        
        console.log(`✅ Successfully processed ${transformedTrips.length} trips`);

        
        const allTimestamps = transformedTrips.flatMap(trip => 
          trip.events.map(e => new Date(e.timestamp).getTime())
        );
        const earliest = Math.min(...allTimestamps);
        setSimulationStartTime(earliest);
        setCurrentSimulationTime(0);

        setTrips(transformedTrips);
        setLoading(false);
      } catch (err) {
        console.error('Load error:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    loadTripData();
  }, []);

 
  useEffect(() => {
    if (isPlaying && simulationStartTime) {
      intervalRef.current = setInterval(() => {
        setCurrentSimulationTime(prev => prev + (60000 * speed));
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, speed, simulationStartTime]);

  const handlePlayPause = () => setIsPlaying(!isPlaying);
  
  const handleReset = () => {
    setCurrentSimulationTime(0);
    setIsPlaying(false);
  };

  const handleSpeedChange = (newSpeed) => setSpeed(newSpeed);

  
  const getProcessedTrips = () => {
    if (!simulationStartTime || !trips.length) return [];
    
    const currentAbsoluteTime = simulationStartTime + currentSimulationTime;

    return trips.map(trip => {
      const relevantEvents = trip.events.filter(e => 
        new Date(e.timestamp).getTime() <= currentAbsoluteTime
      );
      
      const latestEvent = relevantEvents[relevantEvents.length - 1];
      
      if (!latestEvent) {
        return {
          ...trip,
          currentProgress: 0,
          currentSpeed: 0,
          currentFuel: 100,
          eventsProcessed: 0,
          alerts: [],
          currentLocation: null,
          status: trip.metadata?.status || 'pending'
        };
      }

      const progress = latestEvent.progress || 0;
      const speed = latestEvent.speed || 0;
      const fuel = latestEvent.fuel_level || 100;

      const alerts = [];
      
      
      if (fuel < 25) {
        alerts.push({ 
          type: 'warning', 
          message: `Low fuel: ${fuel.toFixed(0)}%`, 
          icon: '⛽' 
        });
      }
      
      
      if (speed > 120) { 
        alerts.push({ 
          type: 'warning', 
          message: `High speed: ${speed.toFixed(0)} km/h`, 
          icon: '⚡' 
        });
      }

     
      if (latestEvent.raw?.overspeed) {
        alerts.push({ 
          type: 'error', 
          message: 'Overspeeding detected', 
          icon: '🚨' 
        });
      }

      
      if (latestEvent.raw?.device?.battery_level < 20) {
        alerts.push({ 
          type: 'warning', 
          message: 'Low device battery', 
          icon: '🔋' 
        });
      }

      // Check trip status
      if (trip.metadata?.status === 'cancelled') {
        alerts.push({ 
          type: 'error', 
          message: 'Trip cancelled', 
          icon: '🚫' 
        });
      }

      return {
        ...trip,
        currentProgress: progress,
        currentSpeed: speed,
        currentFuel: fuel,
        eventsProcessed: relevantEvents.length,
        alerts,
        currentLocation: latestEvent.location,
        status: progress >= 100 ? 'completed' : (trip.metadata?.status || 'active')
      };
    });
  };

  const processedTrips = getProcessedTrips();

  
  const metrics = {
    activeTrips: processedTrips.filter(t => t.status === 'active').length,
    completedTrips: processedTrips.filter(t => t.status === 'completed').length,
    cancelledTrips: processedTrips.filter(t => t.status === 'cancelled').length,
    totalTrips: trips.length,
    avgProgress: processedTrips.length > 0 
      ? processedTrips.reduce((sum, t) => sum + t.currentProgress, 0) / processedTrips.length 
      : 0,
    totalAlerts: processedTrips.reduce((sum, t) => sum + t.alerts.length, 0),
    trips50Plus: processedTrips.filter(t => t.currentProgress >= 50).length,
    trips80Plus: processedTrips.filter(t => t.currentProgress >= 80).length,
    totalDistance: processedTrips.reduce((sum, t) => sum + (t.metadata?.total_distance || 0), 0),
    avgSpeed: processedTrips.length > 0
      ? processedTrips.reduce((sum, t) => sum + t.currentSpeed, 0) / processedTrips.length
      : 0
  };


  const formatCurrentTime = () => {
    if (!simulationStartTime) return '00:00:00';
    const minutes = Math.floor(currentSimulationTime / 60000);
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <h2 className="loading-title">Loading Fleet Data</h2>
          <p className="loading-text">Connecting to tracking system...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <div className="error-screen">
          <div className="error-icon">⚠️</div>
          <h2 className="error-title">Unable to Load Data</h2>
          <p className="error-message">{error}</p>
          <p className="error-hint">
            Please ensure your JSON files are in the <code>/public/trip-data/</code> directory
          </p>
          <button className="retry-button" onClick={() => window.location.reload()}>
            <span>↻</span>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Header
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        onReset={handleReset}
        speed={speed}
        onSpeedChange={handleSpeedChange}
        currentTime={formatCurrentTime()}
        tripsCount={metrics.activeTrips}
      />

      <div className="dashboard-content">
        <MetricsGrid metrics={metrics} />
        <InsightsPanel 
           trips={trips} 
            processedTrips={processedTrips} 
  />
        
        <ChartsSection trips={processedTrips} />
         <EventTimeline 
          trips={trips}
          currentSimulationTime={currentSimulationTime}
         simulationStartTime={simulationStartTime}
       />

        <div className="trips-section">
          <div className="section-header">
            <h2 className="section-title">
              <span className="title-icon">🚚</span>
              Live Trip Monitoring
            </h2>
            <div className="section-actions">
              <button className="filter-button active">
                <span>📊</span>
                All Trips
              </button>
              <button className="filter-button">
                <span>⚡</span>
                Active
              </button>
              <button className="filter-button">
                <span>✅</span>
                Completed
              </button>
            </div>
          </div>

          <div className="trips-grid">
            {processedTrips.map(trip => (
              <TripCard key={trip.trip_id} trip={trip} />
            ))}
          </div>
        </div>
      </div>

     
      <footer className="dashboard-footer">
        <p>FleetTrack Dashboard © 2024 | Real-time Fleet Management System</p>
        <div className="footer-stats">
          <span>🚛 {trips.length} Vehicles</span>
          <span>•</span>
          <span>📊 {processedTrips.reduce((sum, t) => sum + t.eventsProcessed, 0)} Events Processed</span>
          <span>•</span>
          <span>⚡ {speed}x Speed</span>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;