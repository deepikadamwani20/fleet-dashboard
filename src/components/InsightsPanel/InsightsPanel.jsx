// components/InsightsPanel/InsightsPanel.jsx
import React, { useMemo } from 'react';
import './InsightsPanel.css';

const InsightsPanel = ({ trips, processedTrips }) => {
 
  const insights = useMemo(() => {
    if (!processedTrips.length) return null;


    const calculateFleetScore = () => {
      const avgProgress = processedTrips.reduce((sum, t) => sum + t.currentProgress, 0) / processedTrips.length;
      const onTimeTrips = processedTrips.filter(t => t.currentSpeed > 40).length;
      const alertRatio = processedTrips.reduce((sum, t) => sum + t.alerts.length, 0) / processedTrips.length;
      
      const score = (
        (avgProgress * 0.4) + 
        ((onTimeTrips / processedTrips.length * 100) * 0.4) +
        (Math.max(0, 100 - alertRatio * 20) * 0.2)
      );
      
      return Math.round(score);
    };


    const calculateEfficiency = () => {
      const speeds = processedTrips.map(t => t.currentSpeed).filter(s => s > 0);
      const avgSpeed = speeds.reduce((a, b) => a + b, 0) / speeds.length;
      const targetSpeed = 60;
      
      return {
        speedEfficiency: Math.round((avgSpeed / targetSpeed) * 100),
        fuelEfficiency: Math.round(processedTrips.reduce((sum, t) => sum + t.currentFuel, 0) / processedTrips.length),
        onTimePerformance: Math.round((processedTrips.filter(t => t.currentProgress >= 50).length / processedTrips.length) * 100)
      };
    };


    const analyzeRisks = () => {
      const highRiskTrips = processedTrips.filter(t => 
        t.alerts.length > 2 || t.currentFuel < 25 || t.currentSpeed > 100
      );
      
      const risks = [];
      
      
      const lowFuelTrips = processedTrips.filter(t => t.currentFuel < 30);
      if (lowFuelTrips.length > 0) {
        risks.push({
          type: 'critical',
          category: 'Fuel',
          message: `${lowFuelTrips.length} vehicle(s) need refueling`,
          impact: 'High',
          trips: lowFuelTrips.map(t => t.vehicle_id)
        });
      }

      const overspeedTrips = processedTrips.filter(t => t.currentSpeed > 100);
      if (overspeedTrips.length > 0) {
        risks.push({
          type: 'warning',
          category: 'Speed',
          message: `${overspeedTrips.length} vehicle(s) overspeeding`,
          impact: 'Medium',
          trips: overspeedTrips.map(t => t.vehicle_id)
        });
      }

      
      const delayedTrips = processedTrips.filter(t => t.currentSpeed < 30 && t.currentProgress < 50);
      if (delayedTrips.length > 0) {
        risks.push({
          type: 'warning',
          category: 'Delay',
          message: `${delayedTrips.length} trip(s) behind schedule`,
          impact: 'Medium',
          trips: delayedTrips.map(t => t.vehicle_id)
        });
      }

      return { highRiskTrips, risks };
    };


    const analyzeCosts = () => {
      const totalDistance = processedTrips.reduce((sum, t) => sum + (t.metadata?.total_distance || 0), 0);
      const avgFuelPrice = 1.5; 
      const avgConsumption = 0.08; 
      
      const estimatedFuelCost = totalDistance * avgConsumption * avgFuelPrice;
      const estimatedMaintenanceCost = totalDistance * 0.05; 
      
      return {
        totalDistance: Math.round(totalDistance),
        estimatedFuelCost: Math.round(estimatedFuelCost),
        estimatedMaintenanceCost: Math.round(estimatedMaintenanceCost),
        totalEstimatedCost: Math.round(estimatedFuelCost + estimatedMaintenanceCost)
      };
    };

   
    const generatePredictions = () => {
      const predictions = [];
      
    
      processedTrips.forEach(trip => {
        if (trip.currentSpeed > 0 && trip.currentProgress < 100) {
          const remaining = trip.metadata?.total_distance * (100 - trip.currentProgress) / 100;
          const eta = remaining / trip.currentSpeed;
          
          if (eta < 1) {
            predictions.push({
              type: 'success',
              message: `${trip.vehicle_id} arriving in ${Math.round(eta * 60)} minutes`,
              category: 'ETA'
            });
          }
        }
      });


      processedTrips.forEach(trip => {
        if (trip.currentFuel < 40 && trip.currentProgress < 90) {
          predictions.push({
            type: 'warning',
            message: `${trip.vehicle_id} may need refueling soon`,
            category: 'Fuel'
          });
        }
      });

      return predictions;
    };

    
    const getPerformers = () => {
      const sorted = [...processedTrips].sort((a, b) => b.currentProgress - a.currentProgress);
      
      return {
        best: sorted.slice(0, 2).map(t => ({
          vehicle: t.vehicle_id,
          progress: t.currentProgress,
          speed: t.currentSpeed
        })),
        needsAttention: sorted.slice(-2).map(t => ({
          vehicle: t.vehicle_id,
          progress: t.currentProgress,
          alerts: t.alerts.length
        }))
      };
    };

    return {
      fleetScore: calculateFleetScore(),
      efficiency: calculateEfficiency(),
      risks: analyzeRisks(),
      costs: analyzeCosts(),
      predictions: generatePredictions(),
      performers: getPerformers()
    };
  }, [processedTrips]);

  if (!insights) {
    return <div className="insights-panel">Loading insights...</div>;
  }

  return (
    <div className="insights-panel">
      <div className="insights-header">
        <h2 className="insights-title">
          <span className="title-icon">🧠</span>
          Fleet Intelligence
        </h2>
        <span className="insights-badge">AI-Powered</span>
      </div>

      <div className="insights-grid">
     
        <div className="insight-card featured">
          <div className="insight-header">
            <span className="insight-icon">⭐</span>
            <h3>Fleet Performance Score</h3>
          </div>
          <div className="score-display">
            <div className="score-circle" style={{ '--score': insights.fleetScore }}>
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" className="score-bg" />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="45" 
                  className="score-progress"
                  style={{ 
                    strokeDasharray: `${insights.fleetScore * 2.827}, 282.7`,
                    stroke: insights.fleetScore > 80 ? '#10b981' : insights.fleetScore > 60 ? '#f59e0b' : '#ef4444'
                  }}
                />
              </svg>
              <div className="score-value">{insights.fleetScore}</div>
            </div>
            <div className="score-label">
              {insights.fleetScore > 80 ? 'Excellent' : insights.fleetScore > 60 ? 'Good' : 'Needs Improvement'}
            </div>
          </div>
          <div className="score-breakdown">
            <div className="breakdown-item">
              <span className="breakdown-label">Speed Efficiency</span>
              <span className="breakdown-value">{insights.efficiency.speedEfficiency}%</span>
            </div>
            <div className="breakdown-item">
              <span className="breakdown-label">Fuel Status</span>
              <span className="breakdown-value">{insights.efficiency.fuelEfficiency}%</span>
            </div>
            <div className="breakdown-item">
              <span className="breakdown-label">On-Time Performance</span>
              <span className="breakdown-value">{insights.efficiency.onTimePerformance}%</span>
            </div>
          </div>
        </div>

        {/* Risk Analysis */}
        <div className="insight-card">
          <div className="insight-header">
            <span className="insight-icon">⚠️</span>
            <h3>Risk Analysis</h3>
            <span className="risk-count">{insights.risks.risks.length}</span>
          </div>
          <div className="risk-list">
            {insights.risks.risks.length === 0 ? (
              <div className="no-risks">
                <span className="success-icon">✅</span>
                <p>No critical risks detected</p>
              </div>
            ) : (
              insights.risks.risks.map((risk, idx) => (
                <div key={idx} className={`risk-item risk-${risk.type}`}>
                  <div className="risk-header">
                    <span className="risk-category">{risk.category}</span>
                    <span className="risk-impact">{risk.impact} Impact</span>
                  </div>
                  <p className="risk-message">{risk.message}</p>
                  <div className="risk-trips">
                    {risk.trips.slice(0, 3).map((tripId, i) => (
                      <span key={i} className="trip-badge">{tripId}</span>
                    ))}
                    {risk.trips.length > 3 && (
                      <span className="trip-badge more">+{risk.trips.length - 3}</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Cost Analysis */}
        <div className="insight-card">
          <div className="insight-header">
            <span className="insight-icon">💰</span>
            <h3>Cost Analysis</h3>
          </div>
          <div className="cost-grid">
            <div className="cost-item">
              <div className="cost-label">Total Distance</div>
              <div className="cost-value">{insights.costs.totalDistance.toLocaleString()} km</div>
            </div>
            <div className="cost-item">
              <div className="cost-label">Fuel Cost</div>
              <div className="cost-value">${insights.costs.estimatedFuelCost.toLocaleString()}</div>
            </div>
            <div className="cost-item">
              <div className="cost-label">Maintenance</div>
              <div className="cost-value">${insights.costs.estimatedMaintenanceCost.toLocaleString()}</div>
            </div>
            <div className="cost-item total">
              <div className="cost-label">Total Estimated</div>
              <div className="cost-value">${insights.costs.totalEstimatedCost.toLocaleString()}</div>
            </div>
          </div>
        </div>

       
        <div className="insight-card">
          <div className="insight-header">
            <span className="insight-icon">🔮</span>
            <h3>Predictive Insights</h3>
          </div>
          <div className="predictions-list">
            {insights.predictions.length === 0 ? (
              <p className="no-predictions">All systems nominal</p>
            ) : (
              insights.predictions.map((pred, idx) => (
                <div key={idx} className={`prediction-item prediction-${pred.type}`}>
                  <span className="prediction-category">{pred.category}</span>
                  <p className="prediction-message">{pred.message}</p>
                </div>
              ))
            )}
          </div>
        </div>

       
        <div className="insight-card">
          <div className="insight-header">
            <span className="insight-icon">🏆</span>
            <h3>Performance Leaders</h3>
          </div>
          <div className="performers-section">
            <div className="performers-group">
              <h4 className="performers-label">Top Performers</h4>
              {insights.performers.best.map((perf, idx) => (
                <div key={idx} className="performer-item best">
                  <span className="performer-rank">{idx + 1}</span>
                  <span className="performer-name">{perf.vehicle}</span>
                  <span className="performer-stat">{perf.progress.toFixed(0)}% complete</span>
                </div>
              ))}
            </div>
            <div className="performers-group">
              <h4 className="performers-label">Needs Attention</h4>
              {insights.performers.needsAttention.map((perf, idx) => (
                <div key={idx} className="performer-item attention">
                  <span className="performer-name">{perf.vehicle}</span>
                  <span className="performer-stat">{perf.progress.toFixed(0)}% | {perf.alerts} alerts</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        
        <div className="insight-card">
          <div className="insight-header">
            <span className="insight-icon">⚡</span>
            <h3>Recommended Actions</h3>
          </div>
          <div className="actions-list">
            {insights.risks.risks.length > 0 && (
              <button className="action-btn critical">
                <span className="action-icon">🚨</span>
                <div className="action-content">
                  <span className="action-title">Address Critical Risks</span>
                  <span className="action-desc">{insights.risks.risks.length} issues need attention</span>
                </div>
              </button>
            )}
            <button className="action-btn">
              <span className="action-icon">📊</span>
              <div className="action-content">
                <span className="action-title">Generate Report</span>
                <span className="action-desc">Export detailed analytics</span>
              </div>
            </button>
            <button className="action-btn">
              <span className="action-icon">🔔</span>
              <div className="action-content">
                <span className="action-title">Set Alert Thresholds</span>
                <span className="action-desc">Customize monitoring rules</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsightsPanel;