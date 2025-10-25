import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { FaClock, FaExclamationTriangle, FaCheckCircle, FaInfoCircle, FaPlane } from 'react-icons/fa';
import axios from 'axios';

const DelayAdvisor = () => {
  const [formData, setFormData] = useState({
    flight_id: '',
    reason: '',
    new_departure_time: ''
  });
  const [flights, setFlights] = useState([]);
  const [rescheduleSuggestions, setRescheduleSuggestions] = useState(null);
  const [rescheduleLogs, setRescheduleLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const delayReasons = [
    'weather',
    'maintenance',
    'crew delay',
    'air traffic',
    'security',
    'passenger delay'
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [flightsResponse, logsResponse] = await Promise.all([
        axios.get('/api/get_flights'),
        axios.get('/api/get_reschedule_logs')
      ]);

      setFlights(flightsResponse.data.flights || []);
      setRescheduleLogs(logsResponse.data.reschedule_logs || []);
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

  const handleAnalyzeDelay = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('/api/reschedule_flight', {
        flight_id: parseInt(formData.flight_id),
        reason: formData.reason
      });
      
      setRescheduleSuggestions(response.data);
    } catch (error) {
      console.error('Error analyzing delay:', error);
      alert('Error analyzing delay. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReschedule = async () => {
    if (!formData.new_departure_time) {
      alert('Please select a new departure time');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/reschedule_flight', {
        flight_id: parseInt(formData.flight_id),
        reason: formData.reason,
        new_departure_time: formData.new_departure_time
      });
      
      if (response.data.status === 'success') {
        alert('Flight rescheduled successfully!');
        setFormData({
          flight_id: '',
          reason: '',
          new_departure_time: ''
        });
        setRescheduleSuggestions(null);
        fetchData(); // Refresh data
      }
    } catch (error) {
      console.error('Error rescheduling flight:', error);
      alert('Error rescheduling flight. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-airline-gray-800 mb-2">
          Delay & Rescheduling Advisor
        </h1>
        <p className="text-airline-gray-600">
          AI-powered delay analysis and intelligent rescheduling suggestions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Delay Analysis Form */}
        <Card
          title="Analyze Flight Delay"
          subtitle="Get AI recommendations for rescheduling"
          icon={FaClock}
        >
          <form onSubmit={handleAnalyzeDelay} className="space-y-4">
            <div>
              <label className="label">Select Flight</label>
              <select
                name="flight_id"
                value={formData.flight_id}
                onChange={handleInputChange}
                className="input-field"
                required
              >
                <option value="">Select Flight to Reschedule</option>
                {flights.map(flight => (
                  <option key={flight.id} value={flight.id}>
                    {flight.flight_number} - {flight.origin} to {flight.destination} 
                    ({formatDateTime(flight.departure_time)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Delay Reason</label>
              <select
                name="reason"
                value={formData.reason}
                onChange={handleInputChange}
                className="input-field"
                required
              >
                <option value="">Select Delay Reason</option>
                {delayReasons.map(reason => (
                  <option key={reason} value={reason}>
                    {reason.charAt(0).toUpperCase() + reason.slice(1).replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <FaInfoCircle className="text-sm" />
              )}
              <span>{loading ? 'Analyzing...' : 'Analyze Delay'}</span>
            </button>
          </form>
        </Card>

        {/* AI Suggestions */}
        {rescheduleSuggestions && (
          <Card
            title="AI Rescheduling Analysis"
            subtitle="Intelligent delay management"
            icon={FaInfoCircle}
            className="bg-blue-50"
          >
            <div className="space-y-4">
              {/* Reason Analysis */}
              <div>
                <h4 className="font-medium text-airline-gray-800 mb-2">Delay Analysis</h4>
                <div className="bg-white p-3 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-airline-gray-600">Reason</span>
                    <span className="font-medium">{rescheduleSuggestions.ai_suggestions.reason_analysis.reason}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-airline-gray-600">Estimated Delay</span>
                    <span className="font-medium">{rescheduleSuggestions.ai_suggestions.reason_analysis.estimated_delay} minutes</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-airline-gray-600">Severity</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(rescheduleSuggestions.ai_suggestions.reason_analysis.severity)}`}>
                      {rescheduleSuggestions.ai_suggestions.reason_analysis.severity}
                    </span>
                  </div>
                </div>
              </div>

              {/* Suggested Times */}
              {rescheduleSuggestions.ai_suggestions.suggested_times && rescheduleSuggestions.ai_suggestions.suggested_times.length > 0 && (
                <div>
                  <h4 className="font-medium text-airline-gray-800 mb-2">Suggested Reschedule Times</h4>
                  <div className="space-y-2">
                    {rescheduleSuggestions.ai_suggestions.suggested_times.map((time, index) => (
                      <div key={index} className="bg-white p-3 rounded-lg border border-airline-gray-200">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-medium">{formatDateTime(time.time)}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            time.confidence === 'high' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'
                          }`}>
                            {time.confidence}
                          </span>
                        </div>
                        <div className="text-sm text-airline-gray-600">{time.reason}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Impact Assessment */}
              {rescheduleSuggestions.ai_suggestions.impact_assessment && (
                <div>
                  <h4 className="font-medium text-airline-gray-800 mb-2">Impact Assessment</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(rescheduleSuggestions.ai_suggestions.impact_assessment).map(([key, value]) => (
                      <div key={key} className="bg-white p-2 rounded text-center">
                        <div className="text-xs text-airline-gray-600 capitalize">{key.replace('_', ' ')}</div>
                        <div className={`text-sm font-medium ${getImpactColor(value)} px-2 py-1 rounded-full`}>
                          {value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reschedule Action */}
              {rescheduleSuggestions.ai_suggestions.suggested_times && rescheduleSuggestions.ai_suggestions.suggested_times.length > 0 && (
                <div>
                  <h4 className="font-medium text-airline-gray-800 mb-2">Reschedule Flight</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="label">Select New Departure Time</label>
                      <select
                        value={formData.new_departure_time}
                        onChange={handleInputChange}
                        name="new_departure_time"
                        className="input-field"
                      >
                        <option value="">Choose from AI suggestions</option>
                        {rescheduleSuggestions.ai_suggestions.suggested_times.map((time, index) => (
                          <option key={index} value={time.time}>
                            {formatDateTime(time.time)} ({time.confidence})
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      onClick={handleReschedule}
                      disabled={loading || !formData.new_departure_time}
                      className="btn-primary w-full flex items-center justify-center space-x-2"
                    >
                      {loading ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <FaPlane className="text-sm" />
                      )}
                      <span>{loading ? 'Rescheduling...' : 'Reschedule Flight'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>

      {/* Reschedule History */}
      <Card
        title="Reschedule History"
        subtitle={`${rescheduleLogs.length} flights rescheduled`}
        icon={FaClock}
      >
        {rescheduleLogs.length > 0 ? (
          <div className="space-y-4">
            {rescheduleLogs.map((log) => (
              <div key={log.id} className="bg-airline-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-medium text-airline-gray-800">
                      Flight ID: {log.flight_id}
                    </div>
                    <div className="text-sm text-airline-gray-600">
                      Reason: {log.reason}
                    </div>
                  </div>
                  <div className="text-sm text-airline-gray-500">
                    {formatDateTime(log.created_at)}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-3">
                  <div className="bg-white p-3 rounded">
                    <div className="text-xs text-airline-gray-600">Original Time</div>
                    <div className="font-medium">{formatDateTime(log.original_departure)}</div>
                  </div>
                  <div className="bg-white p-3 rounded">
                    <div className="text-xs text-airline-gray-600">New Time</div>
                    <div className="font-medium text-green-600">{formatDateTime(log.new_departure)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-airline-gray-500">
            <FaClock className="text-4xl mx-auto mb-4 opacity-50" />
            <p>No reschedules yet</p>
            <p className="text-sm">Use the form above to analyze and reschedule delayed flights</p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default DelayAdvisor;