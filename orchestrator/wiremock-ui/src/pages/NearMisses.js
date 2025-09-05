import React, { useState, useEffect } from 'react';
import { Target, AlertTriangle, Search, Filter, BarChart3, Eye } from 'lucide-react';
import { wiremockEndpoints } from '../services/wiremockApi';

const NearMisses = () => {
  const [nearMisses, setNearMisses] = useState([]);
  const [unmatchedNearMisses, setUnmatchedNearMisses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchRequest, setSearchRequest] = useState({
    method: 'GET',
    url: '',
    headers: {},
    body: ''
  });
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchNearMisses();
  }, []);

  const fetchNearMisses = async () => {
    try {
      setLoading(true);
      // Only fetch unmatched near misses since there's no general near-misses endpoint
      const unmatchedRes = await wiremockEndpoints.getNearMissesForUnmatchedRequests();
      
      setNearMisses([]); // No general near misses endpoint
      setUnmatchedNearMisses(unmatchedRes.data.nearMisses || []);
    } catch (err) {
      setError('Failed to fetch near misses');
      console.error('Near misses error:', err);
    } finally {
      setLoading(false);
    }
  };

  const findNearMissesByRequest = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await wiremockEndpoints.getNearMissesByRequest(searchRequest);
      setNearMisses(response.data.nearMisses || []);
    } catch (err) {
      setError('Failed to find near misses: ' + err.message);
      console.error('Find near misses error:', err);
    } finally {
      setLoading(false);
    }
  };

  const findNearMissesByPattern = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await wiremockEndpoints.getNearMissesByRequestPattern(searchRequest);
      setNearMisses(response.data.nearMisses || []);
    } catch (err) {
      setError('Failed to find near misses by pattern: ' + err.message);
      console.error('Find near misses by pattern error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getDistanceColor = (distance) => {
    if (distance < 0.1) return 'text-green-600';
    if (distance < 0.3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getDistanceLabel = (distance) => {
    if (distance < 0.1) return 'Very Close';
    if (distance < 0.3) return 'Close';
    if (distance < 0.6) return 'Moderate';
    return 'Far';
  };

  const NearMissCard = ({ nearMiss, type = 'general' }) => (
    <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              nearMiss.request?.method === 'GET' ? 'bg-green-100 text-green-800' :
              nearMiss.request?.method === 'POST' ? 'bg-blue-100 text-blue-800' :
              nearMiss.request?.method === 'PUT' ? 'bg-yellow-100 text-yellow-800' :
              nearMiss.request?.method === 'DELETE' ? 'bg-red-100 text-red-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {nearMiss.request?.method || 'ANY'}
            </span>
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
              Near Miss
            </span>
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {nearMiss.request?.url || nearMiss.request?.absoluteUrl || 'No URL'}
          </h3>
          
          {nearMiss.matchResult && (
            <div className="mb-3">
              <span className="text-sm text-gray-600">Match Distance: </span>
              <span className={`font-medium ${getDistanceColor(nearMiss.matchResult.distance)}`}>
                {getDistanceLabel(nearMiss.matchResult.distance)} 
                ({nearMiss.matchResult.distance.toFixed(4)})
              </span>
            </div>
          )}
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-600">
            <div>
              <p className="font-medium">Client IP</p>
              <p className="font-mono">{nearMiss.request?.clientIp || 'Unknown'}</p>
            </div>
            <div>
              <p className="font-medium">Timestamp</p>
              <p>{nearMiss.request?.loggedDateString || 'N/A'}</p>
            </div>
            <div>
              <p className="font-medium">Type</p>
              <p className="capitalize">{type}</p>
            </div>
          </div>
        </div>
      </div>
      
      {nearMiss.request?.headers && Object.keys(nearMiss.request.headers).length > 0 && (
        <div className="bg-gray-50 rounded p-3 mb-3">
          <p className="text-sm text-gray-600 mb-2">Headers:</p>
          <div className="text-xs font-mono bg-white p-2 rounded border max-h-20 overflow-y-auto">
            {Object.entries(nearMiss.request.headers).map(([key, value]) => (
              <div key={key} className="mb-1">
                <span className="font-medium">{key}:</span> {value}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {nearMiss.request?.body && (
        <div className="bg-gray-50 rounded p-3">
          <p className="text-sm text-gray-600 mb-2">Body:</p>
          <div className="text-xs font-mono bg-white p-2 rounded border max-h-20 overflow-y-auto">
            {nearMiss.request.body}
          </div>
        </div>
      )}
    </div>
  );

  const SearchForm = () => (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Search Near Misses</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Method</label>
          <select
            value={searchRequest.method}
            onChange={(e) => setSearchRequest(prev => ({ ...prev, method: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
            <option value="PATCH">PATCH</option>
            <option value="HEAD">HEAD</option>
            <option value="OPTIONS">OPTIONS</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">URL</label>
          <input
            type="text"
            value={searchRequest.url}
            onChange={(e) => setSearchRequest(prev => ({ ...prev, url: e.target.value }))}
            placeholder="/api/endpoint"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Body (Optional)</label>
        <textarea
          value={searchRequest.body}
          onChange={(e) => setSearchRequest(prev => ({ ...prev, body: e.target.value }))}
          placeholder="Request body content..."
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>
      
      <div className="flex space-x-3">
        <button
          onClick={findNearMissesByRequest}
          disabled={loading}
          className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
        >
          <Search className="h-4 w-4" />
          <span>Find by Request</span>
        </button>
        
        <button
          onClick={findNearMissesByPattern}
          disabled={loading}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          <Filter className="h-4 w-4" />
          <span>Find by Pattern</span>
        </button>
        
        <button
          onClick={fetchNearMisses}
          disabled={loading}
          className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors"
        >
          <BarChart3 className="h-4 w-4" />
          <span>Show All</span>
        </button>
      </div>
    </div>
  );

  if (loading && nearMisses.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error && nearMisses.length === 0) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-red-800">Error</h3>
        <p className="text-red-700">{error}</p>
        <button
          onClick={fetchNearMisses}
          className="mt-3 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const allNearMisses = [...nearMisses, ...unmatchedNearMisses];
  const allCount = nearMisses.length;
  const unmatchedCount = unmatchedNearMisses.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Near Misses</h1>
        <button
          onClick={fetchNearMisses}
          className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Target className="h-4 w-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-500">
              <Target className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Near Misses</p>
              <p className="text-2xl font-semibold text-gray-900">{allCount}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-500">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Unmatched Near Misses</p>
              <p className="text-2xl font-semibold text-gray-900">{unmatchedCount}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-500">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Analysis</p>
              <p className="text-sm text-gray-900">Request Patterns</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search Form */}
      <SearchForm />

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
              All Near Misses ({allCount})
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

      {/* Near Misses List */}
      <div className="space-y-4">
        {allNearMisses.length === 0 ? (
          <div className="text-center py-12">
            <Target className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-500 text-lg">No near misses found</p>
            <p className="text-gray-400">Try searching for specific requests or patterns</p>
          </div>
        ) : (
          allNearMisses.map((nearMiss, index) => (
            <NearMissCard 
              key={`${nearMiss.request?.loggedDate}-${index}`} 
              nearMiss={nearMiss}
              type={unmatchedNearMisses.includes(nearMiss) ? 'unmatched' : 'general'}
            />
          ))
        )}
      </div>

      {/* Help Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">About Near Misses</h3>
        <div className="prose text-sm text-gray-600">
          <p className="mb-3">
            Near misses help you understand why requests aren't matching your stub mappings. 
            They show the closest matches and their distance scores.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Distance Scores:</h4>
              <ul className="space-y-1 text-sm">
                <li><span className="text-green-600">0.0 - 0.1:</span> Very Close Match</li>
                <li><span className="text-yellow-600">0.1 - 0.3:</span> Close Match</li>
                <li><span className="text-orange-600">0.3 - 0.6:</span> Moderate Match</li>
                <li><span className="text-red-600">0.6 - 1.0:</span> Poor Match</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Use Cases:</h4>
              <ul className="space-y-1 text-sm">
                <li>• Debug why requests aren't matching</li>
                <li>• Find similar stub mappings</li>
                <li>• Optimize your stub configuration</li>
                <li>• Understand request patterns</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NearMisses;
