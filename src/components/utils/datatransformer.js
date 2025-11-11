// utils/dataTransformer.js

/**
 * Transform array of events into trip structure
 * Handles your JSON format: array of event objects
 */
export const transformEventsToTrips = (eventsArray) => {
  if (!Array.isArray(eventsArray)) {
    console.error('Expected array of events, got:', typeof eventsArray);
    return [];
  }

  // Group events by trip_id
  const tripGroups = {};
  
  eventsArray.forEach(event => {
    const tripId = event.trip_id;
    if (!tripId) {
      console.warn('Event missing trip_id:', event);
      return;
    }
    
    if (!tripGroups[tripId]) {
      tripGroups[tripId] = [];
    }
    tripGroups[tripId].push(event);
  });

  console.log(`📊 Found ${Object.keys(tripGroups).length} unique trips`);

  // Convert grouped events into trip objects
  return Object.entries(tripGroups).map(([tripId, events]) => {
    // Sort events by timestamp
    const sortedEvents = events.sort((a, b) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    const firstEvent = sortedEvents[0];
    const lastEvent = sortedEvents[sortedEvents.length - 1];
    
    // Find specific event types
    const tripStartEvent = sortedEvents.find(e => e.event_type === 'trip_started');
    const tripEndEvent = sortedEvents.find(e => e.event_type === 'trip_completed' || e.event_type === 'trip_ended');
    const cancelEvent = sortedEvents.find(e => e.event_type === 'trip_cancelled');

    // Calculate total distance
    const totalDistance = tripStartEvent?.planned_distance_km || 
                         Math.max(...sortedEvents.map(e => e.distance_travelled_km || 0)) ||
                         0;

    // Determine trip status
    let status = 'active';
    if (cancelEvent) {
      status = 'cancelled';
    } else if (tripEndEvent) {
      status = 'completed';
    } else if (lastEvent.distance_travelled_km >= totalDistance * 0.99) {
      status = 'completed';
    }

    // Extract origin and destination (you can enhance this)
    const origin = extractLocationName(firstEvent.location) || 'Starting Point';
    const destination = extractLocationName(lastEvent.location) || 'Destination';

    return {
      trip_id: tripId,
      vehicle_id: firstEvent.vehicle_id,
      metadata: {
        origin: origin,
        destination: destination,
        total_distance: totalDistance,
        status: status,
        device_id: firstEvent.device_id,
        start_time: firstEvent.timestamp,
        end_time: lastEvent.timestamp,
        estimated_duration_hours: tripStartEvent?.estimated_duration_hours || 0
      },
      events: sortedEvents.map(event => ({
        timestamp: event.timestamp,
        event_type: event.event_type,
        location: event.location,
        speed: event.movement?.speed_kmh || 0,
        // Calculate fuel based on distance (simulation)
        fuel_level: calculateFuelLevel(event.distance_travelled_km, totalDistance),
        // Calculate progress percentage
        progress: totalDistance > 0 ? (event.distance_travelled_km / totalDistance * 100) : 0,
        distance: event.distance_travelled_km || 0,
        description: formatEventDescription(event),
        // Additional data
        heading: event.movement?.heading_degrees,
        signal_quality: event.signal_quality,
        battery_level: event.device?.battery_level,
        overspeed: event.overspeed,
        // Keep original data for reference
        raw: event
      }))
    };
  });
};

/**
 * Calculate fuel level based on distance traveled
 */
const calculateFuelLevel = (distanceTraveled, totalDistance) => {
  if (!totalDistance || totalDistance === 0) return 100;
  
  // Assume fuel depletes proportionally to distance
  // Start at 100%, end at 20% minimum
  const fuelUsed = (distanceTraveled / totalDistance) * 80;
  return Math.max(100 - fuelUsed, 20);
};

/**
 * Format event description for display
 */
const formatEventDescription = (event) => {
  const type = event.event_type.replace(/_/g, ' ').toUpperCase();
  
  switch (event.event_type) {
    case 'trip_started':
      return `Trip Started - ${event.planned_distance_km?.toFixed(0)} km planned`;
    case 'location_ping':
      return `Location Update - ${event.movement?.speed_kmh?.toFixed(0)} km/h`;
    case 'overspeed_alert':
      return `Overspeed Alert - ${event.movement?.speed_kmh?.toFixed(0)} km/h`;
    case 'harsh_braking':
      return 'Harsh Braking Detected';
    case 'harsh_acceleration':
      return 'Harsh Acceleration Detected';
    case 'trip_completed':
      return 'Trip Completed Successfully';
    case 'trip_cancelled':
      return 'Trip Cancelled';
    default:
      return type;
  }
};

/**
 * Extract location name from coordinates (placeholder)
 * You can integrate with reverse geocoding API
 */
const extractLocationName = (location) => {
  if (!location || !location.lat || !location.lng) return null;
  
  // Placeholder - you can add reverse geocoding here
  return `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`;
};

/**
 * Validate event structure
 */
export const validateEvent = (event) => {
  const requiredFields = ['event_id', 'event_type', 'timestamp', 'vehicle_id', 'trip_id'];
  const missingFields = requiredFields.filter(field => !(field in event));
  
  if (missingFields.length > 0) {
    console.warn(`Event missing fields: ${missingFields.join(', ')}`, event);
    return false;
  }
  
  return true;
};

/**
 * Get trip statistics
 */
export const getTripStatistics = (trip) => {
  if (!trip || !trip.events) return null;

  const events = trip.events;
  const speeds = events.map(e => e.speed).filter(s => s > 0);
  const distances = events.map(e => e.distance);

  return {
    totalEvents: events.length,
    avgSpeed: speeds.length > 0 ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0,
    maxSpeed: speeds.length > 0 ? Math.max(...speeds) : 0,
    totalDistance: Math.max(...distances),
    duration: new Date(events[events.length - 1].timestamp).getTime() - 
              new Date(events[0].timestamp).getTime(),
    alertCount: events.filter(e => e.overspeed || e.event_type.includes('alert')).length
  };
};

/**
 * Filter events by type
 */
export const filterEventsByType = (events, eventType) => {
  return events.filter(event => event.event_type === eventType);
};

/**
 * Get events in time range
 */
export const getEventsInTimeRange = (events, startTime, endTime) => {
  return events.filter(event => {
    const eventTime = new Date(event.timestamp).getTime();
    return eventTime >= startTime && eventTime <= endTime;
  });
};