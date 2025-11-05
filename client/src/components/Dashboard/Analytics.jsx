import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../../services/api';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Loader2 } from 'lucide-react';

const Analytics = () => {
  const [productionData, setProductionData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProductionTrends();
  }, []);

  const loadProductionTrends = async () => {
    try {
      setLoading(true);
      const response = await analyticsAPI.getProductionTrends();
      const trends = response.data.data.trends;
      
      // Format data for charts
      const formattedData = trends.map(item => ({
        date: new Date(item.date_recorded).toLocaleDateString('id-ID', { 
          month: 'short', 
          day: 'numeric' 
        }),
        location: item.location,
        production: parseFloat(item.production_rate) || 0,
        weather: item.weather_condition
      }));

      setProductionData(formattedData);
    } catch (error) {
      console.error('Failed to load production trends:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Production Rate Chart */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Production Rate Trends
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={productionData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="production" 
              stroke="#0ea5e9" 
              strokeWidth={2}
              name="Production Rate"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Location Comparison */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Production by Location
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={productionData.slice(0, 10)}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="location" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="production" fill="#0ea5e9" name="Production Rate" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Analytics;

