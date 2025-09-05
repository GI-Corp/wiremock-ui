import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, Search, Filter } from 'lucide-react';
import { wiremockEndpoints } from '../services/wiremockApi';

const Mappings = () => {
  const [mappings, setMappings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedMapping, setSelectedMapping] = useState(null);

  useEffect(() => {
    fetchMappings();
  }, []);

  const fetchMappings = async () => {
    try {
      setLoading(true);
      const response = await wiremockEndpoints.getMappings();
      setMappings(response.data.mappings || []);
    } catch (err) {
      setError('Failed to fetch mappings');
      console.error('Mappings error:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteMapping = async (id) => {
    if (window.confirm('Are you sure you want to delete this mapping?')) {
      try {
        await wiremockEndpoints.deleteMapping(id);
        fetchMappings();
      } catch (err) {
        console.error('Delete error:', err);
        alert('Failed to delete mapping');
      }
    }
  };

  const filteredMappings = mappings.filter(mapping =>
    mapping.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    mapping.request?.url?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    mapping.request?.method?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const MappingCard = ({ mapping }) => (
    <div className="bg-white rounded-lg shadow p-6 border-l-4 border-primary-500">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {mapping.name || 'Unnamed Mapping'}
          </h3>
          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              mapping.request?.method === 'GET' ? 'bg-green-100 text-green-800' :
              mapping.request?.method === 'POST' ? 'bg-blue-100 text-blue-800' :
              mapping.request?.method === 'PUT' ? 'bg-yellow-100 text-yellow-800' :
              mapping.request?.method === 'DELETE' ? 'bg-red-100 text-red-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {mapping.request?.method || 'ANY'}
            </span>
            <span className="font-mono">{mapping.request?.url || 'No URL'}</span>
          </div>
          <p className="text-gray-600 text-sm">
            Priority: {mapping.priority || 'Default'} | 
            ID: {mapping.id?.substring(0, 8)}...
          </p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => setSelectedMapping(mapping)}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
            title="View Details"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => setSelectedMapping(mapping)}
            className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-100 rounded"
            title="Edit"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => deleteMapping(mapping.id)}
            className="p-2 text-red-600 hover:text-red-900 hover:bg-red-100 rounded"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {mapping.response && (
        <div className="bg-gray-50 rounded p-3">
          <p className="text-sm text-gray-600 mb-2">Response:</p>
          <div className="text-xs font-mono bg-white p-2 rounded border">
            Status: {mapping.response.status || '200'} | 
            Headers: {Object.keys(mapping.response.headers || {}).length} | 
            Body: {mapping.response.body ? 'Yes' : 'No'}
          </div>
        </div>
      )}
    </div>
  );

  const MappingModal = ({ mapping, onClose, mode = 'view' }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">
            {mode === 'view' ? 'Mapping Details' : 'Edit Mapping'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        
        <div className="p-6">
          <pre className="bg-gray-100 p-4 rounded overflow-x-auto text-sm">
            {JSON.stringify(mapping, null, 2)}
          </pre>
        </div>
        
        <div className="flex justify-end space-x-3 p-6 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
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
        <h3 className="text-lg font-medium text-red-800">Error</h3>
        <p className="text-red-700">{error}</p>
        <button
          onClick={fetchMappings}
          className="mt-3 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Mappings</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Create Mapping</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search mappings by name, URL, or method..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Filter className="h-4 w-4" />
            <span>Filter</span>
          </button>
        </div>
      </div>

      {/* Mappings List */}
      <div className="space-y-4">
        {filteredMappings.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No mappings found</p>
            <p className="text-gray-400">Create your first mapping to get started</p>
          </div>
        ) : (
          filteredMappings.map((mapping) => (
            <MappingCard key={mapping.id} mapping={mapping} />
          ))
        )}
      </div>

      {/* Modals */}
      {selectedMapping && (
        <MappingModal
          mapping={selectedMapping}
          onClose={() => setSelectedMapping(null)}
        />
      )}
      
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold">Create New Mapping</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6">
              <p className="text-gray-600">
                Mapping creation form will be implemented here. For now, you can create mappings directly via the Wiremock API.
              </p>
            </div>
            
            <div className="flex justify-end space-x-3 p-6 border-t">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Mappings;
