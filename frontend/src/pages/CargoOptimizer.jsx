import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { FaBoxes, FaWeight, FaChartPie, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import axios from 'axios';

const CargoOptimizer = () => {
  const [formData, setFormData] = useState({
    aircraft_type: '',
    total_weight: '',
    cargo_type: '',
    flight_id: ''
  });
  const [aircraftTypes, setAircraftTypes] = useState([]);
  const [flights, setFlights] = useState([]);
  const [optimizationResult, setOptimizationResult] = useState(null);
  const [cargoLoads, setCargoLoads] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [aircraftResponse, flightsResponse, cargoResponse] = await Promise.all([
        axios.get('/api/aircraft_types'),
        axios.get('/api/get_flights'),
        axios.get('/api/get_cargo_loads')
      ]);

      setAircraftTypes(aircraftResponse.data.aircraft_types || []);
      setFlights(flightsResponse.data.flights || []);
      setCargoLoads(cargoResponse.data.cargo_loads || []); // Already parsed by backend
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
    setLoading(true);

    try {
      const response = await axios.post('/api/optimize_cargo', {
        ...formData,
        total_weight: parseFloat(formData.total_weight)
      });
      
      setOptimizationResult(response.data);
      fetchData(); // Refresh cargo loads
    } catch (error) {
      console.error('Error optimizing cargo:', error);
      alert('Error optimizing cargo. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-airline-gray-800 mb-2">
          Cargo Load Optimizer
        </h1>
        <p className="text-airline-gray-600">
          AI-powered cargo distribution and weight optimization
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Cargo Optimization Form */}
        <Card
          title="Optimize Cargo Load"
          subtitle="Get AI recommendations for cargo distribution"
          icon={FaBoxes}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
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

            <div>
              <label className="label">Total Cargo Weight (kg)</label>
              <input
                type="number"
                name="total_weight"
                value={formData.total_weight}
                onChange={handleInputChange}
                className="input-field"
                placeholder="e.g., 50000"
                min="0"
                step="0.1"
                required
              />
            </div>

            <div>
              <label className="label">Cargo Type</label>
              <select
                name="cargo_type"
                value={formData.cargo_type}
                onChange={handleInputChange}
                className="input-field"
                required
              >
                <option value="">Select Cargo Type</option>
                <option value="perishable">Perishable</option>
                <option value="non-perishable">Non-Perishable</option>
              </select>
            </div>

            <div>
              <label className="label">Flight (Optional)</label>
              <select
                name="flight_id"
                value={formData.flight_id}
                onChange={handleInputChange}
                className="input-field"
              >
                <option value="">Select Flight</option>
                {flights.map(flight => (
                  <option key={flight.id} value={flight.id}>
                    {flight.flight_number} - {flight.origin} to {flight.destination}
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
                <FaChartPie className="text-sm" />
              )}
              <span>{loading ? 'Optimizing...' : 'Optimize Cargo'}</span>
            </button>
          </form>
        </Card>

        {/* Optimization Results */}
        {optimizationResult && (
          <Card
            title="Optimization Results"
            subtitle="AI-powered cargo distribution"
            icon={FaChartPie}
            className={optimizationResult.error ? 'bg-red-50' : 'bg-green-50'}
          >
            {optimizationResult.error ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-red-600">
                  <FaExclamationTriangle />
                  <span className="font-medium">Error</span>
                </div>
                <p className="text-red-600">{optimizationResult.error}</p>
                {optimizationResult.suggestion && (
                  <p className="text-sm text-red-500 bg-red-100 p-2 rounded">
                    {optimizationResult.suggestion}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm text-airline-gray-600">Total Weight</div>
                    <div className="text-lg font-bold text-airline-gray-800">
                      {optimizationResult.total_weight} kg
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm text-airline-gray-600">Capacity Utilization</div>
                    <div className="text-lg font-bold text-airline-blue-600">
                      {optimizationResult.utilization_percentage}%
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-airline-gray-800 mb-3">Cargo Distribution</h4>
                  <div className="space-y-2">
                    {optimizationResult.distribution && Object.entries(optimizationResult.distribution).map(([section, data]) => (
                      <div key={section} className="bg-white p-3 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium">{section}</span>
                          <span className="text-sm text-airline-gray-600">
                            {data.percentage}%
                          </span>
                        </div>
                        <div className="flex justify-between text-sm text-airline-gray-600">
                          <span>{data.weight} kg</span>
                          <span>Max: {data.max_capacity} kg</span>
                        </div>
                        <div className="w-full bg-airline-gray-200 rounded-full h-2 mt-2">
                          <div
                            className="bg-airline-blue-600 h-2 rounded-full"
                            style={{ width: `${data.percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {optimizationResult.recommendations && (
                  <div>
                    <h4 className="font-medium text-green-600 mb-2 flex items-center space-x-2">
                      <FaCheckCircle />
                      <span>AI Recommendations</span>
                    </h4>
                    <ul className="space-y-1">
                      {optimizationResult.recommendations.map((rec, index) => (
                        <li key={index} className="text-sm text-green-600 bg-green-50 p-2 rounded">
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </Card>
        )}
      </div>

      {/* Cargo Loads History */}
      <Card
        title="Cargo Optimization History"
        subtitle={`${cargoLoads.length} optimizations completed`}
        icon={FaWeight}
      >
        {cargoLoads.length > 0 ? (
          <div className="space-y-4">
            {cargoLoads.map((load) => {
              // optimized_distribution is already parsed by backend
              const distribution = load.optimized_distribution || {};
              
              return (
                <div key={load.id} className="bg-airline-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-medium text-airline-gray-800">
                        {load.aircraft_type}
                      </div>
                      <div className="text-sm text-airline-gray-600">
                        {load.total_weight} kg • {load.cargo_type}
                      </div>
                    </div>
                    <div className="text-sm text-airline-gray-500">
                      {formatDateTime(load.created_at)}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    {Object.entries(distribution).map(([section, data]) => (
                      <div key={section} className="bg-white p-2 rounded text-center">
                        <div className="text-xs text-airline-gray-600">{section}</div>
                        <div className="font-medium text-airline-gray-800">{data.weight} kg</div>
                        <div className="text-xs text-airline-gray-500">{data.percentage}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-airline-gray-500">
            <FaBoxes className="text-4xl mx-auto mb-4 opacity-50" />
            <p>No cargo optimizations yet</p>
            <p className="text-sm">Use the form above to optimize your first cargo load</p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default CargoOptimizer;