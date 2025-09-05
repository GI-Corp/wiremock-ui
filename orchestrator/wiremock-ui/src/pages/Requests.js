import React, { useState, useEffect } from 'react';
import { Activity, Clock, Search, RefreshCw, Eye, Filter, AlertTriangle } from 'lucide-react';
import { wiremockEndpoints } from '../services/wiremockApi';

const Requests = () => {
  const [requests, setRequests] = useState([]);
  const [unmatchedRequests, setUnmatchedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchRequests();
    const interval = setInterval(fetchRequests, 5000); // Auto-refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const [requestsRes, unmatchedRes] = await Promise.all([
        wiremockEndpoints.getRequests(),
        wiremockEndpoints.getUnmatchedRequests(),
      ]);
      
      setRequests(requestsRes.data.requests || []);
      setUnmatchedRequests(unmatchedRes.data.requests || []);
    } catch (err) {
      setError('Failed to fetch requests');
      console.error('Requests error:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetRequests = async () => {
    if (window.confirm('Are you sure you want to reset all requests? This will clear the request history.')) {
      try {
        await wiremockEndpoints.resetRequests();
        fetchRequests();
      } catch (err) {
        console.error('Reset error:', err);
        alert('Failed to reset requests');
      }
    }
  };

  const getFilteredRequests = () => {
    const allRequests = [...requests, ...unmatchedRequests];
    return allRequests.filter(request =>
      request.request?.url?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.request?.method?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.request?.clientIp?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const RequestCard = ({ request, isUnmatched = false }) => (
    <div className={`bg-white rounded-lg shadow p-6 border-l-4 ${
      isUnmatched ? 'border-red-500' : 'border-green-500'
    }`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              request.request?.method === 'GET' ? 'bg-green-100 text-green-800' :
              request.request?.method === 'POST' ? 'bg-blue-100 text-blue-800' :
              request.request?.method === 'PUT' ? 'bg-yellow-100 text-yellow-800' :
              request.request?.method === 'DELETE' ? 'bg-red-100 text-red-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {request.request?.method || 'ANY'}
            </span>
            {isUnmatched && (
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                Unmatched
              </span>
            )}
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {request.request?.url || 'No URL'}
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
            <div>
              <p className="font-medium">Client IP</p>
              <p className="font-mono">{request.request?.clientIp || 'Unknown'}</p>
            </div>
            <div>
              <p className="font-medium">Timestamp</p>
              <p>{new Date(request.request?.loggedDateTime || Date.now()).toLocaleString()}</p>
            </div>
            <div>
              <p className="font-medium">Response Time</p>
              <p>{request.response?.responseDelay || 0}ms</p>
            </div>
            <div>
              <p className="font-medium">Status</p>
              <p className={`font-medium ${
                request.response?.status >= 200 && request.response?.status < 300 ? 'text-green-600' :
                request.response?.status >= 400 ? 'text-red-600' : 'text-yellow-600'
              }`}>
                {request.response?.status || 'N/A'}
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={() => setSelectedRequest(request)}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
            title="View Details"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {request.request?.headers && Object.keys(request.request.headers).length > 0 && (
        <div className="bg-gray-50 rounded p-3">
          <p className="text-sm text-gray-600 mb-2">Headers:</p>
          <div className="text-xs font-mono bg-white p-2 rounded border max-h-20 overflow-y-auto">
            {Object.entries(request.request.headers).map(([key, value]) => (
              <div key={key} className="mb-1">
                <span className="font-medium">{key}:</span> {value}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const RequestModal = ({ request, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Request Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-medium mb-3">Request Information</h3>
            <pre className="bg-gray-100 p-4 rounded overflow-x-auto text-sm">
              {JSON.stringify(request.request, null, 2)}
            </pre>
          </div>
          
          {request.response && (
            <div>
              <h3 className="text-lg font-medium mb-3">Response Information</h3>
              <pre className="bg-gray-100 p-4 rounded overflow-x-auto text-sm">
                {JSON.stringify(request.response, null, 2)}
              </pre>
            </div>
          )}
        </div>
        
        <div className="flex justify-end space-x-3 p-6 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  if (loading && requests.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error && requests.length === 0) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-red-800">Error</h3>
        <p className="text-red-700">{error}</p>
        <button
          onClick={fetchRequests}
          className="mt-3 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const filteredRequests = getFilteredRequests();
  const allRequestsCount = requests.length;
  const unmatchedCount = unmatchedRequests.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Requests</h1>
        <div className="flex space-x-3">
          <button
            onClick={resetRequests}
            className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Reset All</span>
          </button>
          <button
            onClick={fetchRequests}
            className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-500">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Requests</p>
              <p className="text-2xl font-semibold text-gray-900">{allRequestsCount}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-500">
              <Clock className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Matched Requests</p>
              <p className="text-2xl font-semibold text-gray-900">{allRequestsCount - unmatchedCount}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-red-500">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Unmatched Requests</p>
              <p className="text-2xl font-semibold text-gray-900">{unmatchedCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('all')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'all'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              All Requests ({allRequestsCount})
            </button>
            <button
              onClick={() => setActiveTab('unmatched')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'unmatched'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Unmatched ({unmatchedCount})
            </button>
          </nav>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search requests by URL, method, or client IP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No requests found</p>
            <p className="text-gray-400">Make some requests to see them here</p>
          </div>
        ) : (
          filteredRequests.map((request, index) => (
            <RequestCard 
              key={`${request.request?.loggedDateTime}-${index}`} 
              request={request}
              isUnmatched={unmatchedRequests.some(u => u.id === request.id)}
            />
          ))
        )}
      </div>

      {/* Modal */}
      {selectedRequest && (
        <RequestModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
        />
      )}
    </div>
  );
};

export default Requests;
