
import React from 'react';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import './ChartSection.css';

const ChartsSection = ({ trips }) => {
 
  const progressData = trips.map(trip => ({
    name: trip.vehicle_id?.substring(0, 8) || trip.trip_id?.substring(0, 8),
    progress: trip.currentProgress,
    target: 100
  }));

  const speedData = trips.map(trip => ({
    name: trip.vehicle_id?.substring(0, 8) || trip.trip_id?.substring(0, 8),
    current: trip.currentSpeed,
    target: 60
  }));

  const fuelData = trips.map(trip => ({
    name: trip.vehicle_id?.substring(0, 8) || trip.trip_id?.substring(0, 8),
    fuel: trip.currentFuel,
    threshold: 25
  }));

  const statusData = [
    { 
      name: 'Active', 
      value: trips.filter(t => t.status === 'active').length,
      color: '#10b981'
    },
    { 
      name: 'Completed', 
      value: trips.filter(t => t.status === 'completed').length,
      color: '#6366f1'
    },
    { 
      name: 'Cancelled', 
      value: trips.filter(t => t.status === 'cancelled').length,
      color: '#ef4444'
    }
  ].filter(item => item.value > 0);

  
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="tooltip-value" style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="charts-section">
      <div className="section-header">
        <h2 className="section-title">
          <span className="title-icon">📊</span>
          Fleet Analytics
        </h2>
        <p className="section-subtitle">Real-time performance metrics and insights</p>
      </div>

      <div className="charts-grid">
       
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">
              <span className="chart-icon">📈</span>
              Trip Progress
            </h3>
            <span className="chart-badge">Live</span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={progressData}>
                <defs>
                  <linearGradient id="progressGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.3}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(71, 85, 105, 0.3)" />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }}
                />
                <Bar 
                  dataKey="progress" 
                  fill="url(#progressGradient)" 
                  radius={[8, 8, 0, 0]}
                  name="Progress %"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

       
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">
              <span className="chart-icon">🎯</span>
              Fleet Status
            </h3>
            <span className="chart-badge">{trips.length} Trips</span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={90}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

     
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">
              <span className="chart-icon">⚡</span>
              Speed Analysis
            </h3>
            <span className="chart-badge">mph</span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={speedData}>
                <defs>
                  <linearGradient id="speedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(71, 85, 105, 0.3)" />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />
                <YAxis 
                  stroke="#94a3b8"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="current" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  dot={{ fill: '#10b981', r: 6 }}
                  activeDot={{ r: 8 }}
                  name="Current Speed"
                />
                <Line 
                  type="monotone" 
                  dataKey="target" 
                  stroke="#64748b" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                  name="Target Speed"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

   
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">
              <span className="chart-icon">⛽</span>
              Fuel Levels
            </h3>
            <span className="chart-badge warning">Monitor</span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={fuelData}>
                <defs>
                  <linearGradient id="fuelGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.3}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(71, 85, 105, 0.3)" />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />
                <YAxis 
                  stroke="#94a3b8"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }}
                />
                <Bar 
                  dataKey="fuel" 
                  fill="url(#fuelGradient)" 
                  radius={[8, 8, 0, 0]}
                  name="Fuel %"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartsSection;