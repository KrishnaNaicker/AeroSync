import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { FaPlane, FaPlus, FaCheckCircle, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa';
import axios from 'axios';

const FlightScheduler = () => {
  const [formData, setFormData] = useState({
    flight_number: '',
    origin: '',
    destination: '',
    departure_time: '',
    arrival_time: '',
    aircraft_type: ''
  });
  const [flights, setFlights] = useState([]);
  const [aircraftTypes, setAircraftTypes] = useState([]);
  const [airports, setAirports] = useState([]);
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [flightsResponse, aircraftResponse, airportsResponse] = await Promise.all([
        axios.get('/api/get_flights'),
        axios.get('/api/aircraft_types'),
        axios.get('/api/airports')
      ]);

      setFlights(flightsResponse.data.flights || []);
      setAircraftTypes(aircraftResponse.data.aircraft_types || []);
      setAirports(airportsResponse.data.airports || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await axios.post('/api/add_flight', formData);
      
      if (response.data.status === 'success') {
        setAiSuggestions(response.data.ai_suggestions);
        setFormData({
          flight_number: '',
          origin: '',
          destination: '',
          departure_time: '',
          arrival_time: '',
          aircraft_type: ''
        });
        fetchData(); // Refresh flights list
      }
    } catch (error) {
      console.error('Error adding flight:', error);
      alert('Error adding flight. Please try again.');
    } finally {
      setSubmitting(false);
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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-airline-gray-800 mb-2">
          Flight Scheduler
        </h1>
        <p className="text-airline-gray-600">
          AI-powered flight scheduling with conflict detection
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Add Flight Form */}
        <Card
          title="Schedule New Flight"
          subtitle="Add flight with AI suggestions"
          icon={FaPlus}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Flight Number</label>
              <input
                type="text"
                name="flight_number"
                value={formData.flight_number}
                onChange={handleInputChange}
                className="input-field"
                placeholder="e.g., AA123"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Origin</label>
                <select
                  name="origin"
                  value={formData.origin}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                >
                  <option value="">Select Origin</option>
                  {airports.map(airport => (
                    <option key={airport} value={airport}>{airport}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Destination</label>
                <select
                  name="destination"
                  value={formData.destination}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                >
                  <option value="">Select Destination</option>
                  {airports.map(airport => (
                    <option key={airport} value={airport}>{airport}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Departure Time</label>
                <input
                  type="datetime-local"
                  name="departure_time"
                  value={formData.departure_time}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="label">Arrival Time</label>
                <input
                  type="datetime-local"
                  name="arrival_time"
                  value={formData.arrival_time}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Aircraft Type</label>
              <select
                name="aircraft_type"
                value={formData.aircraft_type}
                onChange={handleInputChange}
                className="input-field"
                required
              >
                <option value="">Select Aircraft</option>
                {aircraftTypes.map(aircraft => (
                  <option key={aircraft} value={aircraft}>{aircraft}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <FaPlus className="text-sm" />
              )}
              <span>{submitting ? 'Scheduling...' : 'Schedule Flight'}</span>
            </button>
          </form>
        </Card>

        {/* AI Suggestions */}
        {aiSuggestions && (
          <Card
            title="AI Suggestions"
            subtitle="Intelligent recommendations"
            icon={FaInfoCircle}
            className="bg-blue-50"
          >
            <div className="space-y-4">
              {aiSuggestions.warnings && aiSuggestions.warnings.length > 0 && (
                <div>
                  <h4 className="font-medium text-red-600 mb-2 flex items-center space-x-2">
                    <FaExclamationTriangle />
                    <span>Warnings</span>
                  </h4>
                  <ul className="space-y-1">
                    {aiSuggestions.warnings.map((warning, index) => (
                      <li key={index} className="text-sm text-red-600 bg-red-50 p-2 rounded">
                        {warning}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {aiSuggestions.recommendations && aiSuggestions.recommendations.length > 0 && (
                <div>
                  <h4 className="font-medium text-green-600 mb-2 flex items-center space-x-2">
                    <FaCheckCircle />
                    <span>Recommendations</span>
                  </h4>
                  <ul className="space-y-1">
                    {aiSuggestions.recommendations.map((rec, index) => (
                      <li key={index} className="text-sm text-green-600 bg-green-50 p-2 rounded">
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {aiSuggestions.optimal_time && (
                <div>
                  <h4 className="font-medium text-blue-600 mb-2">Alternative Times</h4>
                  <div className="space-y-2">
                    {aiSuggestions.optimal_time.map((time, index) => (
                      <div key={index} className="text-sm bg-blue-50 p-2 rounded">
                        <div className="font-medium">{new Date(time.time).toLocaleString()}</div>
                        <div className="text-blue-600">{time.reason}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>

      {/* Flights List */}
      <Card
        title="Scheduled Flights"
        subtitle={`${flights.length} flights scheduled`}
        icon={FaPlane}
      >
        {flights.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-airline-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-airline-gray-700">Flight</th>
                  <th className="text-left py-3 px-4 font-medium text-airline-gray-700">Route</th>
                  <th className="text-left py-3 px-4 font-medium text-airline-gray-700">Departure</th>
                  <th className="text-left py-3 px-4 font-medium text-airline-gray-700">Arrival</th>
                  <th className="text-left py-3 px-4 font-medium text-airline-gray-700">Aircraft</th>
                  <th className="text-left py-3 px-4 font-medium text-airline-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {flights.map((flight) => (
                  <tr key={flight.id} className="border-b border-airline-gray-100 hover:bg-airline-gray-50">
                    <td className="py-3 px-4 font-medium text-airline-gray-800">
                      {flight.flight_number}
                    </td>
                    <td className="py-3 px-4 text-airline-gray-600">
                      {flight.origin} → {flight.destination}
                    </td>
                    <td className="py-3 px-4 text-airline-gray-600">
                      {formatDateTime(flight.departure_time)}
                    </td>
                    <td className="py-3 px-4 text-airline-gray-600">
                      {formatDateTime(flight.arrival_time)}
                    </td>
                    <td className="py-3 px-4 text-airline-gray-600">
                      {flight.aircraft_type}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          flight.status
                        )}`}
                      >
                        {flight.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-airline-gray-500">
            <FaPlane className="text-4xl mx-auto mb-4 opacity-50" />
            <p>No flights scheduled yet</p>
            <p className="text-sm">Use the form above to schedule your first flight</p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default FlightScheduler;