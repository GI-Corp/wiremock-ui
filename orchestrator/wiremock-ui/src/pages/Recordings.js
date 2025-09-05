import React, { useState, useEffect } from 'react';
import { Play, Square, Camera, Download, Upload, Settings, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { wiremockEndpoints } from '../services/wiremockApi';

const Recordings = () => {
  const [recordingStatus, setRecordingStatus] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedMappings, setRecordedMappings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recordingConfig, setRecordingConfig] = useState({
    targetBaseUrl: '',
    filters: {},
    captureHeaders: {},
    extractBodyCriteria: {
      textSizeThreshold: '2 kb',
      binarySizeThreshold: '1 Mb'
    },
    persist: true,
    repeatsAsScenarios: true
  });

  useEffect(() => {
    fetchRecordingStatus();
  }, []);

  const fetchRecordingStatus = async () => {
    try {
      const response = await wiremockEndpoints.getRecordingStatus();
      setRecordingStatus(response.data);
      setIsRecording(response.data.status === 'Recording');
    } catch (err) {
      console.error('Failed to fetch recording status:', err);
    }
  };

  const startRecording = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const config = {
        ...recordingConfig,
        targetBaseUrl: recordingConfig.targetBaseUrl || 'http://example.com'
      };
      
      await wiremockEndpoints.startRecording(config);
      setIsRecording(true);
      fetchRecordingStatus();
    } catch (err) {
      setError('Failed to start recording: ' + err.message);
      console.error('Start recording error:', err);
    } finally {
      setLoading(false);
    }
  };

  const stopRecording = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await wiremockEndpoints.stopRecording();
      setRecordedMappings(response.data.mappings || []);
      setIsRecording(false);
      fetchRecordingStatus();
    } catch (err) {
      setError('Failed to stop recording: ' + err.message);
      console.error('Stop recording error:', err);
    } finally {
      setLoading(false);
    }
  };

  const takeSnapshot = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await wiremockEndpoints.takeRecordingSnapshot({
        ...recordingConfig,
        filters: recordingConfig.filters
      });
      setRecordedMappings(response.data.mappings || []);
    } catch (err) {
      setError('Failed to take snapshot: ' + err.message);
      console.error('Snapshot error:', err);
    } finally {
      setLoading(false);
    }
  };

  const downloadMappings = () => {
    if (recordedMappings.length === 0) return;
    
    const dataStr = JSON.stringify(recordedMappings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wiremock-recordings-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const StatusBadge = ({ status }) => {
    const getStatusConfig = (status) => {
      switch (status) {
        case 'Recording':
          return { color: 'bg-red-100 text-red-800', icon: Play };
        case 'Stopped':
          return { color: 'bg-green-100 text-green-800', icon: Square };
        case 'NeverStarted':
          return { color: 'bg-gray-100 text-gray-800', icon: Clock };
        default:
          return { color: 'bg-gray-100 text-gray-800', icon: AlertCircle };
      }
    };

    const config = getStatusConfig(status);
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        <Icon className="h-4 w-4 mr-2" />
        {status}
      </span>
    );
  };

  const ConfigSection = ({ title, children }) => (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      {children}
    </div>
  );

  if (loading && !recordingStatus) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Recordings</h1>
        <div className="flex space-x-3">
          {!isRecording ? (
            <button
              onClick={startRecording}
              disabled={loading}
              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              <Play className="h-4 w-4" />
              <span>Start Recording</span>
            </button>
          ) : (
            <button
              onClick={stopRecording}
              disabled={loading}
              className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
            >
              <Square className="h-4 w-4" />
              <span>Stop Recording</span>
            </button>
          )}
          
          <button
            onClick={takeSnapshot}
            disabled={loading || isRecording}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <Camera className="h-4 w-4" />
            <span>Take Snapshot</span>
          </button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-600 mr-3" />
            <span className="text-red-800">{error}</span>
          </div>
        </div>
      )}

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-500">
              <Play className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Recording Status</p>
              <div className="mt-2">
                <StatusBadge status={recordingStatus?.status || 'Unknown'} />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-500">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Recorded Mappings</p>
              <p className="text-2xl font-semibold text-gray-900">{recordedMappings.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-500">
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Configuration</p>
              <p className="text-sm text-gray-900">
                {recordingConfig.persist ? 'Persistent' : 'Temporary'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recording Configuration */}
      <ConfigSection title="Recording Configuration">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target Base URL
            </label>
            <input
              type="url"
              value={recordingConfig.targetBaseUrl}
              onChange={(e) => setRecordingConfig(prev => ({ ...prev, targetBaseUrl: e.target.value }))}
              placeholder="http://example.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Persist Mappings
            </label>
            <select
              value={recordingConfig.persist.toString()}
              onChange={(e) => setRecordingConfig(prev => ({ ...prev, persist: e.target.value === 'true' }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Text Size Threshold
            </label>
            <input
              type="text"
              value={recordingConfig.extractBodyCriteria.textSizeThreshold}
              onChange={(e) => setRecordingConfig(prev => ({
                ...prev,
                extractBodyCriteria: { ...prev.extractBodyCriteria, textSizeThreshold: e.target.value }
              }))}
              placeholder="2 kb"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Binary Size Threshold
            </label>
            <input
              type="text"
              value={recordingConfig.extractBodyCriteria.binarySizeThreshold}
              onChange={(e) => setRecordingConfig(prev => ({
                ...prev,
                extractBodyCriteria: { ...prev.extractBodyCriteria, binarySizeThreshold: e.target.value }
              }))}
              placeholder="1 Mb"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
      </ConfigSection>

      {/* Recorded Mappings */}
      {recordedMappings.length > 0 && (
        <ConfigSection title="Recorded Mappings">
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-600">
              {recordedMappings.length} mapping(s) recorded
            </p>
            <button
              onClick={downloadMappings}
              className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Download JSON</span>
            </button>
          </div>

          <div className="space-y-4">
            {recordedMappings.map((mapping, index) => (
              <div key={mapping.id || index} className="bg-gray-50 rounded-lg p-4 border-l-4 border-primary-500">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 mb-2">
                      {mapping.name || `Mapping ${index + 1}`}
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Method:</span>
                        <span className="ml-2 px-2 py-1 bg-gray-200 rounded text-xs">
                          {mapping.request?.method || 'ANY'}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">URL:</span>
                        <span className="ml-2 font-mono text-xs">
                          {mapping.request?.url || mapping.request?.urlPath || 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Status:</span>
                        <span className="ml-2 px-2 py-1 bg-green-200 rounded text-xs">
                          {mapping.response?.status || 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Priority:</span>
                        <span className="ml-2">{mapping.priority || 'Default'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ConfigSection>
      )}

      {/* Help Information */}
      <ConfigSection title="How to Use">
        <div className="prose text-sm text-gray-600">
          <ol className="list-decimal list-inside space-y-2">
            <li>
              <strong>Configure Recording:</strong> Set the target URL and other options above
            </li>
            <li>
              <strong>Start Recording:</strong> Click "Start Recording" to begin capturing API calls
            </li>
            <li>
              <strong>Make API Calls:</strong> Send requests to your target API through Wiremock
            </li>
            <li>
              <strong>Stop Recording:</strong> Click "Stop Recording" to generate stub mappings
            </li>
            <li>
              <strong>Download Mappings:</strong> Export the recorded mappings as JSON
            </li>
          </ol>
          
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <p className="text-blue-800">
              <strong>Tip:</strong> Use the "Take Snapshot" button to capture current state without starting a new recording session.
            </p>
          </div>
        </div>
      </ConfigSection>
    </div>
  );
};

export default Recordings;
