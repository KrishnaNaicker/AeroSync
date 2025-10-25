import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/Card';
import { FaPlane, FaBoxes, FaClock, FaChartLine, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';
import axios from 'axios';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalFlights: 0,
    activeFlights: 0,
    delayedFlights: 0,
    cargoOptimizations: 0
  });
  const [recentFlights, setRecentFlights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [flightsResponse, cargoResponse] = await Promise.all([
        axios.get('/api/get_flights'),
        axios.get('/api/get_cargo_loads')
      ]);

      const flights = flightsResponse.data.flights || [];
      const cargoLoads = cargoResponse.data.cargo_loads || [];

      setStats({
        totalFlights: flights.length,
        activeFlights: flights.filter(f => f.status === 'scheduled').length,
        delayedFlights: flights.filter(f => f.status === 'delayed').length,
        cargoOptimizations: cargoLoads.length
      });

      setRecentFlights(flights.slice(0, 5));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return 'text-green-600 bg-green-100';
      case 'delayed': return 'text-yellow-600 bg-yellow-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-airline-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-airline-gray-800 mb-2">
          Airline AI Scheduler Dashboard
        </h1>
        <p className="text-airline-gray-600">
          Intelligent flight management and cargo optimization system
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card
          title="Total Flights"
          subtitle={`${stats.totalFlights} scheduled`}
          icon={FaPlane}
          className="bg-gradient-to-r from-airline-blue-50 to-airline-blue-100"
        >
          <div className="text-3xl font-bold text-airline-blue-600">
            {stats.totalFlights}
          </div>
        </Card>

        <Card
          title="Active Flights"
          subtitle="Currently scheduled"
          icon={FaCheckCircle}
          className="bg-gradient-to-r from-green-50 to-green-100"
        >
          <div className="text-3xl font-bold text-green-600">
            {stats.activeFlights}
          </div>
        </Card>

        <Card
          title="Delayed Flights"
          subtitle="Requiring attention"
          icon={FaExclamationTriangle}
          className="bg-gradient-to-r from-yellow-50 to-yellow-100"
        >
          <div className="text-3xl font-bold text-yellow-600">
            {stats.delayedFlights}
          </div>
        </Card>

        <Card
          title="Cargo Optimizations"
          subtitle="AI-powered solutions"
          icon={FaBoxes}
          className="bg-gradient-to-r from-purple-50 to-purple-100"
        >
          <div className="text-3xl font-bold text-purple-600">
            {stats.cargoOptimizations}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card
          title="Flight Scheduling"
          subtitle="Add and manage flight schedules"
          icon={FaPlane}
        >
          <p className="text-airline-gray-600 mb-4">
            Use AI to schedule flights with conflict detection and optimal routing suggestions.
          </p>
          <Link
            to="/flights"
            className="btn-primary inline-flex items-center space-x-2"
          >
            <FaPlane className="text-sm" />
            <span>Schedule Flights</span>
          </Link>
        </Card>

        <Card
          title="Cargo Optimization"
          subtitle="Optimize cargo load distribution"
          icon={FaBoxes}
        >
          <p className="text-airline-gray-600 mb-4">
            Get AI recommendations for efficient cargo loading and weight distribution.
          </p>
          <Link
            to="/cargo"
            className="btn-primary inline-flex items-center space-x-2"
          >
            <FaBoxes className="text-sm" />
            <span>Optimize Cargo</span>
          </Link>
        </Card>

        <Card
          title="Delay Management"
          subtitle="Handle flight delays and rescheduling"
          icon={FaClock}
        >
          <p className="text-airline-gray-600 mb-4">
            Get intelligent rescheduling suggestions for delayed flights.
          </p>
          <Link
            to="/delays"
            className="btn-primary inline-flex items-center space-x-2"
          >
            <FaClock className="text-sm" />
            <span>Manage Delays</span>
          </Link>
        </Card>
      </div>

      {/* Recent Flights */}
      <Card
        title="Recent Flights"
        subtitle="Latest flight activities"
        icon={FaChartLine}
      >
        {recentFlights.length > 0 ? (
          <div className="space-y-3">
            {recentFlights.map((flight) => (
              <div
                key={flight.id}
                className="flex items-center justify-between p-3 bg-airline-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <FaPlane className="text-airline-blue-600" />
                  <div>
                    <div className="font-medium text-airline-gray-800">
                      {flight.flight_number}
                    </div>
                    <div className="text-sm text-airline-gray-600">
                      {flight.origin} → {flight.destination}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-airline-gray-600">
                    {formatDateTime(flight.departure_time)}
                  </div>
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      flight.status
                    )}`}
                  >
                    {flight.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-airline-gray-500">
            <FaPlane className="text-4xl mx-auto mb-4 opacity-50" />
            <p>No flights scheduled yet</p>
            <Link to="/flights" className="btn-primary mt-4 inline-block">
              Schedule Your First Flight
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;