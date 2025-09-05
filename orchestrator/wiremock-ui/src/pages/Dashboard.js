import React, { useState, useEffect } from 'react';
import { Activity, FileText, Clock, AlertTriangle, Plus, RefreshCw, Play, Target } from 'lucide-react';
import { wiremockEndpoints } from '../services/wiremockApi';

const Dashboard = () => {
  const [stats, setStats] = useState({
    mappings: 0,
    requests: 0,
    unmatchedRequests: 0,
    scenarios: 0,
    recordingStatus: null,
    systemInfo: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [mappingsRes, requestsRes, unmatchedRes, scenariosRes, recordingRes] = await Promise.all([
        wiremockEndpoints.getMappings(),
        wiremockEndpoints.getRequests(),
        wiremockEndpoints.getUnmatchedRequests(),
        wiremockEndpoints.getScenarios(),
        wiremockEndpoints.getRecordingStatus(),
      ]);

      setStats({
        mappings: mappingsRes.data.meta.total,
        requests: requestsRes.data.meta.total,
        unmatchedRequests: unmatchedRes.data.requests?.length || 0,
        scenarios: scenariosRes.data.scenarios?.length || 0,
        recordingStatus: recordingRes.data,
        systemInfo: null, // Removed system info as it's not in the API
      });
    } catch (err) {
      setError('Failed to fetch dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, description }) => (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {description && (
            <p className="text-sm text-gray-500">{description}</p>
          )}
        </div>
      </div>
    </div>
  );

  const QuickAction = ({ title, description, icon: Icon, onClick, color }) => (
    <button
      onClick={onClick}
      className="bg-white rounded-lg shadow p-6 text-left hover:shadow-md transition-shadow"
    >
      <div className={`p-3 rounded-full ${color} inline-block mb-4`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </button>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center">
          <AlertTriangle className="h-6 w-6 text-red-600 mr-3" />
          <div>
            <h3 className="text-lg font-medium text-red-800">Error</h3>
            <p className="text-red-700">{error}</p>
            <button
              onClick={fetchDashboardData}
              className="mt-3 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <button
          onClick={fetchDashboardData}
          className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Mappings"
          value={stats.mappings}
          icon={FileText}
          color="bg-blue-500"
          description="Active API mappings"
        />
        <StatCard
          title="Total Requests"
          value={stats.requests}
          icon={Activity}
          color="bg-green-500"
          description="Requests processed"
        />
        <StatCard
          title="Unmatched Requests"
          value={stats.unmatchedRequests}
          icon={AlertTriangle}
          color="bg-yellow-500"
          description="Requests without mappings"
        />
        <StatCard
          title="Scenarios"
          value={stats.scenarios}
          icon={Clock}
          color="bg-purple-500"
          description="Stateful scenarios"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <QuickAction
            title="Create Mapping"
            description="Add a new API mapping"
            icon={Plus}
            color="bg-primary-500"
            onClick={() => window.location.href = '/mappings'}
          />
          <QuickAction
            title="View Requests"
            description="Monitor incoming requests"
            icon={Activity}
            color="bg-green-500"
            onClick={() => window.location.href = '/requests'}
          />
          <QuickAction
            title="Start Recording"
            description="Record API calls"
            icon={Play}
            color="bg-red-500"
            onClick={() => window.location.href = '/recordings'}
          />
          <QuickAction
            title="Near Misses"
            description="Analyze request patterns"
            icon={Target}
            color="bg-yellow-500"
            onClick={() => window.location.href = '/near-misses'}
          />
        </div>
      </div>

      {/* Recording Status */}
      {stats.recordingStatus && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recording Status</h2>
          <div className="flex items-center space-x-4">
            <div className={`px-3 py-2 rounded-full text-sm font-medium ${
              stats.recordingStatus.status === 'Recording' 
                ? 'bg-red-100 text-red-800' 
                : stats.recordingStatus.status === 'Stopped'
                ? 'bg-green-100 text-green-800'
                : 'bg-gray-100 text-gray-800'
            }`}>
              {stats.recordingStatus.status}
            </div>
            <p className="text-gray-600">
              {stats.recordingStatus.status === 'Recording' 
                ? 'Currently recording API calls' 
                : stats.recordingStatus.status === 'Stopped'
                ? 'Recording stopped - ready to start'
                : 'No recording session started yet'
              }
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
