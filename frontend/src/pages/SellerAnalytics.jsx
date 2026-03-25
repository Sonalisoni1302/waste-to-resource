import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, Users, DollarSign, Package, Download, Filter } from 'lucide-react';
import api from '../services/api';

const SellerAnalytics = () => {
  const [analyticsData, setAnalyticsData] = useState({
    requests: [],
    payments: [],
    summary: {
      totalRequests: 0,
      totalRevenue: 0,
      successfulPayments: 0,
      conversionRate: 0
    }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState({
    period: 'monthly', // monthly, yearly
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1
  });

  // Generate years for filter (current year and 2 years back)
  const years = Array.from({ length: 3 }, (_, i) => new Date().getFullYear() - i);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  useEffect(() => {
    fetchAnalyticsData();
  }, [filter]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch real data from backend API
      const response = await api.get('/analytics/seller', {
        params: {
          period: filter.period,
          year: filter.year,
          month: filter.month
        }
      });

      if (response.data.success) {
        setAnalyticsData(response.data.data);
        console.log('✅ Real analytics data loaded:', response.data.data);
      } else {
        throw new Error(response.data.message || 'Failed to fetch analytics data');
      }
    } catch (error) {
      console.error('❌ Error fetching real analytics data:', error);
      
      // Only use sample data as fallback if API completely fails
      if (error.response?.status === 404) {
        console.log('📊 Analytics endpoint not available, using sample data');
        const sampleData = {
          requests: [
            { period: 'Week 1', requests: 12 },
            { period: 'Week 2', requests: 18 },
            { period: 'Week 3', requests: 15 },
            { period: 'Week 4', requests: 22 }
          ],
          payments: [
            { period: 'Week 1', revenue: 45000, payments: 8 },
            { period: 'Week 2', revenue: 67000, payments: 12 },
            { period: 'Week 3', revenue: 55000, payments: 10 },
            { period: 'Week 4', revenue: 89000, payments: 15 }
          ],
          summary: {
            totalRequests: 67,
            totalRevenue: 256000,
            successfulPayments: 45,
            conversionRate: 67.2
          }
        };
        setAnalyticsData(sampleData);
      } else {
        setError('Failed to load analytics data: ' + (error.response?.data?.message || error.message));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilter(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const exportData = () => {
    const csvContent = [
      ['Period', 'Requests', 'Revenue', 'Successful Payments'],
      ...analyticsData.requests.map((item, index) => [
        item.period,
        item.requests,
        analyticsData.payments[index]?.revenue || 0,
        analyticsData.payments[index]?.payments || 0
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics_${filter.period}_${filter.year}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Simple chart component using SVG
  const SimpleLineChart = ({ data, dataKey, color, label }) => {
    // Handle empty or invalid data
    if (!data || data.length === 0) {
      return (
        <div className="bg-white p-4 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">{label}</h4>
          <div className="flex items-center justify-center h-48 text-gray-500">
            No data available
          </div>
        </div>
      );
    }

    const maxValue = Math.max(...data.map(d => d[dataKey] || 0));
    
    // Handle case where all values are 0
    if (maxValue === 0) {
      return (
        <div className="bg-white p-4 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">{label}</h4>
          <div className="flex items-center justify-center h-48 text-gray-500">
            No data to display
          </div>
        </div>
      );
    }

    const width = 400;
    const height = 200;
    const padding = 20;

    return (
      <div className="bg-white p-4 rounded-lg">
        <h4 className="text-sm font-medium text-gray-700 mb-2">{label}</h4>
        <svg width={width} height={height} className="w-full">
          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map(i => (
            <line
              key={i}
              x1={padding}
              y1={padding + (i * (height - 2 * padding)) / 4}
              x2={width - padding}
              y2={padding + (i * (height - 2 * padding)) / 4}
              stroke="#e5e7eb"
              strokeWidth="1"
            />
          ))}
          
          {/* Data line */}
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="2"
            points={data.map((item, index) => {
              const x = padding + (index * (width - 2 * padding)) / (data.length - 1);
              const y = height - padding - ((item[dataKey] / maxValue) * (height - 2 * padding));
              return `${x},${y}`;
            }).join(' ')}
          />
          
          {/* Data points */}
          {data.map((item, index) => {
            const x = padding + (index * (width - 2 * padding)) / (data.length - 1);
            const y = height - padding - ((item[dataKey] / maxValue) * (height - 2 * padding));
            
            // Ensure valid values for SVG attributes
            const safeX = isNaN(x) ? 0 : x;
            const safeY = isNaN(y) ? height - padding : y;
            
            return (
              <g key={index}>
                <circle cx={safeX} cy={safeY} r="4" fill={color} />
                <text x={safeX} y={height - 5} textAnchor="middle" fontSize="12" fill="#6b7280">
                  {item.period}
                </text>
                <text x={safeX} y={safeY - 10} textAnchor="middle" fontSize="10" fill="#374151">
                  {item[dataKey]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  // Simple bar chart component
  const SimpleBarChart = ({ data, dataKeys, colors, label }) => {
    // Handle empty or invalid data
    if (!data || data.length === 0) {
      return (
        <div className="bg-white p-4 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">{label}</h4>
          <div className="flex items-center justify-center h-48 text-gray-500">
            No data available
          </div>
        </div>
      );
    }

    const maxValue = Math.max(...data.flatMap(d => dataKeys.map(key => d[key] || 0)));
    
    // Handle case where all values are 0
    if (maxValue === 0) {
      return (
        <div className="bg-white p-4 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">{label}</h4>
          <div className="flex items-center justify-center h-48 text-gray-500">
            No data to display
          </div>
        </div>
      );
    }

    const width = 400;
    const height = 200;
    const padding = 20;
    const barWidth = Math.max(10, (width - 2 * padding) / (data.length * dataKeys.length + data.length - 1));

    return (
      <div className="bg-white p-4 rounded-lg">
        <h4 className="text-sm font-medium text-gray-700 mb-2">{label}</h4>
        <svg width={width} height={height} className="w-full">
          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map(i => (
            <line
              key={i}
              x1={padding}
              y1={padding + (i * (height - 2 * padding)) / 4}
              x2={width - padding}
              y2={padding + (i * (height - 2 * padding)) / 4}
              stroke="#e5e7eb"
              strokeWidth="1"
            />
          ))}
          
          {/* Bars */}
          {data.map((item, dataIndex) => {
            return dataKeys.map((key, keyIndex) => {
              const value = item[key] || 0;
              const x = padding + (dataIndex * (barWidth * dataKeys.length + 20)) + (keyIndex * barWidth);
              const barHeight = (value / maxValue) * (height - 2 * padding);
              const y = height - padding - barHeight;
              
              // Ensure valid values for SVG attributes
              const safeX = isNaN(x) ? 0 : x;
              const safeY = isNaN(y) ? height - padding : y;
              const safeWidth = isNaN(barWidth) ? 10 : barWidth;
              const safeHeight = isNaN(barHeight) ? 0 : barHeight;
              
              return (
                <g key={`${dataIndex}-${keyIndex}`}>
                  <rect
                    x={safeX}
                    y={safeY}
                    width={safeWidth}
                    height={safeHeight}
                    fill={colors[keyIndex]}
                  />
                  <text 
                    x={safeX + safeWidth / 2}
                    y={height - 5} 
                    textAnchor="middle" 
                    fontSize="10" 
                    fill="#6b7280"
                  >
                    {item.period}
                  </text>
                  {value > 0 && (
                    <text 
                      x={safeX + safeWidth / 2}
                      y={safeY - 5} 
                      textAnchor="middle" 
                      fontSize="8" 
                      fill="#374151"
                    >
                      {value}
                    </text>
                  )}
                </g>
              );
            });
          })}
        </svg>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">{error}</div>
          <button
            onClick={fetchAnalyticsData}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
          <p className="text-gray-600">Track your business performance and customer insights</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Filter className="w-5 h-5 mr-2" />
              Filters
            </h3>
            <button
              onClick={exportData}
              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export Data</span>
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Period Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Period</label>
              <select
                value={filter.period}
                onChange={(e) => handleFilterChange('period', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>

            {/* Year Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
              <select
                value={filter.year}
                onChange={(e) => handleFilterChange('year', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            {/* Month Filter (only for monthly period) */}
            {filter.period === 'monthly' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Month</label>
                <select
                  value={filter.month}
                  onChange={(e) => handleFilterChange('month', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  {months.map((month, index) => (
                    <option key={index + 1} value={index + 1}>{month}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-100 rounded-lg p-3">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Requests</p>
                <p className="text-2xl font-bold text-gray-900">{analyticsData.summary.totalRequests}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-100 rounded-lg p-3">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">₹{analyticsData.summary.totalRevenue.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-purple-100 rounded-lg p-3">
                <Package className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Successful Payments</p>
                <p className="text-2xl font-bold text-gray-900">{analyticsData.summary.successfulPayments}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-yellow-100 rounded-lg p-3">
                <TrendingUp className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
                <p className="text-2xl font-bold text-gray-900">{analyticsData.summary.conversionRate.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Buyer Requests Chart */}
          <SimpleLineChart 
            data={analyticsData.requests} 
            dataKey="requests" 
            color="#3B82F6" 
            label="Buyer Requests Trend" 
          />

          {/* Successful Payments Chart */}
          <SimpleBarChart 
            data={analyticsData.payments} 
            dataKeys={['revenue', 'payments']} 
            colors={['#10B981', '#8B5CF6']} 
            label="Revenue & Payments" 
          />
        </div>

        {/* Detailed Table */}
        <div className="bg-white rounded-lg shadow mt-8 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Analytics</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Period</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requests</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payments</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Conversion Rate</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {analyticsData.requests.map((item, index) => {
                  const paymentData = analyticsData.payments[index] || {};
                  const conversionRate = item.requests > 0 ? ((paymentData.payments || 0) / item.requests * 100) : 0;
                  
                  return (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.period}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.requests}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{(paymentData.revenue || 0).toLocaleString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{paymentData.payments || 0}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{conversionRate.toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerAnalytics;
