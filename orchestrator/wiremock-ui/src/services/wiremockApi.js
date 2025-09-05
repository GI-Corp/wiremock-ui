import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_WIREMOCK_URL || 'http://localhost:8080';

const wiremockApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Wiremock API endpoints
export const wiremockEndpoints = {
  // Stub Mappings
  getMappings: (limit, offset) => wiremockApi.get('/__admin/mappings', { params: { limit, offset } }),
  createMapping: (mapping) => wiremockApi.post('/__admin/mappings', mapping),
  updateMapping: (id, mapping) => wiremockApi.put(`/__admin/mappings/${id}`, mapping),
  deleteMapping: (id) => wiremockApi.delete(`/__admin/mappings/${id}`),
  deleteAllMappings: () => wiremockApi.delete('/__admin/mappings'),
  resetMappings: () => wiremockApi.post('/__admin/mappings/reset'),
  saveMappings: () => wiremockApi.post('/__admin/mappings/save'),
  importMappings: (mappings) => wiremockApi.post('/__admin/mappings/import', mappings),
  findMappingsByMetadata: (metadata) => wiremockApi.post('/__admin/mappings/find-by-metadata', metadata),
  removeMappingsByMetadata: (metadata) => wiremockApi.post('/__admin/mappings/remove-by-metadata', metadata),
  
  // Requests
  getRequests: (limit, since) => wiremockApi.get('/__admin/requests', { params: { limit, since } }),
  getRequestById: (id) => wiremockApi.get(`/__admin/requests/${id}`),
  deleteRequestById: (id) => wiremockApi.delete(`/__admin/requests/${id}`),
  deleteAllRequests: () => wiremockApi.delete('/__admin/requests'),
  resetRequests: () => wiremockApi.post('/__admin/requests/reset'),
  countRequests: (criteria) => wiremockApi.post('/__admin/requests/count', criteria),
  removeRequests: (criteria) => wiremockApi.post('/__admin/requests/remove', criteria),
  findRequests: (criteria) => wiremockApi.post('/__admin/requests/find', criteria),
  getUnmatchedRequests: () => wiremockApi.get('/__admin/requests/unmatched'),
  removeRequestsByMetadata: (metadata) => wiremockApi.post('/__admin/requests/remove-by-metadata', metadata),
  
  // Near Misses
  getNearMissesByRequest: (request) => wiremockApi.post('/__admin/near-misses/request', request),
  getNearMissesByRequestPattern: (pattern) => wiremockApi.post('/__admin/near-misses/request-pattern', pattern),
  getNearMissesForUnmatchedRequests: () => wiremockApi.get('/__admin/requests/unmatched/near-misses'),
  
  // Recordings
  startRecording: (config) => wiremockApi.post('/__admin/recordings/start', config),
  stopRecording: () => wiremockApi.post('/__admin/recordings/stop'),
  getRecordingStatus: () => wiremockApi.get('/__admin/recordings/status'),
  takeRecordingSnapshot: (config) => wiremockApi.post('/__admin/recordings/snapshot', config),
  
  // Scenarios
  getScenarios: () => wiremockApi.get('/__admin/scenarios'),
  resetScenarios: () => wiremockApi.post('/__admin/scenarios/reset'),
  
  // System
  resetAll: () => wiremockApi.post('/__admin/reset'),
  shutdown: () => wiremockApi.post('/__admin/shutdown'),
  getVersion: () => wiremockApi.get('/__admin/version'),
  
  // Global settings
  updateGlobalSettings: (settings) => wiremockApi.post('/__admin/settings', settings),
  
  // Health check
  healthCheck: () => wiremockApi.get('/__admin/health'),
};

export default wiremockApi;
