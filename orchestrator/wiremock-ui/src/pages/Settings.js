import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Info, Server, Database, Globe, Shield, Power, RefreshCw } from 'lucide-react';
import { wiremockEndpoints } from '../services/wiremockApi';

const Settings = () => {
  const [version, setVersion] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showShutdownConfirm, setShowShutdownConfirm] = useState(false);
  const [delaySettings, setDelaySettings] = useState({
    type: 'fixed',
    milliseconds: 0,
    median: 1000,
    sigma: 0.5,
    lower: 500,
    upper: 2000
  });
  const [isUpdatingSettings, setIsUpdatingSettings] = useState(false);

  useEffect(() => {
    fetchSettingsData();
  }, []);

  const fetchSettingsData = async () => {
    try {
      setLoading(true);
      const [versionRes, healthRes] = await Promise.all([
        wiremockEndpoints.getVersion(),
        wiremockEndpoints.healthCheck(),
      ]);
      
      setVersion(versionRes.data);
      setHealth(healthRes.data);
    } catch (err) {
      setError('Failed to fetch settings data');
      console.error('Settings error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateGlobalSettings = async () => {
    try {
      setIsUpdatingSettings(true);
      setError(null);
      
      let settings = {};
      
      if (delaySettings.type === 'fixed') {
        settings.fixedDelay = delaySettings.milliseconds;
      } else if (delaySettings.type === 'lognormal') {
        settings.median = delaySettings.median;
        settings.sigma = delaySettings.sigma;
        settings.type = 'lognormal';
      } else if (delaySettings.type === 'uniform') {
        settings.lower = delaySettings.lower;
        settings.upper = delaySettings.upper;
        settings.type = 'uniform';
      }
      
      await wiremockEndpoints.updateGlobalSettings(settings);
      alert('Global settings updated successfully!');
    } catch (err) {
      setError('Failed to update global settings: ' + err.message);
      console.error('Update settings error:', err);
    } finally {
      setIsUpdatingSettings(false);
    }
  };

  const handleResetAll = async () => {
    if (window.confirm('Are you sure you want to reset all mappings and request journal? This action cannot be undone.')) {
      try {
        await wiremockEndpoints.resetAll();
        alert('All mappings and request journal have been reset successfully!');
        // Refresh the page to show updated state
        window.location.reload();
      } catch (err) {
        setError('Failed to reset: ' + err.message);
        console.error('Reset error:', err);
      }
    }
  };

  const handleShutdown = async () => {
    try {
      await wiremockEndpoints.shutdown();
      setShowShutdownConfirm(false);
      alert('Wiremock server is shutting down...');
    } catch (err) {
      console.error('Shutdown error:', err);
      alert('Failed to shutdown server');
    }
  };

  const InfoCard = ({ title, icon: Icon, children, color = "bg-blue-500" }) => (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center mb-4">
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 ml-3">{title}</h3>
      </div>
      {children}
    </div>
  );

  const InfoRow = ({ label, value, type = "text" }) => (
    <div className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
      <span className="text-sm font-medium text-gray-600">{label}</span>
      <span className={`text-sm ${
        type === "code" ? "font-mono bg-gray-100 px-2 py-1 rounded" : "text-gray-900"
      }`}>
        {value || 'N/A'}
      </span>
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
          onClick={fetchSettingsData}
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
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <button
          onClick={fetchSettingsData}
          className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <SettingsIcon className="h-4 w-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Version Information */}
      {version && (
        <InfoCard title="Version Information" icon={Server} color="bg-blue-500">
          <div className="space-y-2">
            <InfoRow label="WireMock Version" value={version.version} />
          </div>
        </InfoCard>
      )}

      {/* Health Information */}
      {health && (
        <InfoCard title="Health Status" icon={Shield} color="bg-green-500">
          <div className="space-y-2">
            <InfoRow label="Status" value={health.status} />
            <InfoRow label="Message" value={health.message} />
            <InfoRow label="Version" value={health.version} />
            <InfoRow label="Uptime" value={`${Math.floor(health.uptimeInSeconds / 3600)}h ${Math.floor((health.uptimeInSeconds % 3600) / 60)}m`} />
            <InfoRow label="Last Check" value={new Date(health.timestamp).toLocaleString()} />
          </div>
        </InfoCard>
      )}

      {/* Network Information */}
      <InfoCard title="Network Configuration" icon={Globe} color="bg-purple-500">
        <div className="space-y-2">
          <InfoRow label="HTTP Port" value="8080" />
          <InfoRow label="HTTPS Port" value="8081" />
          <InfoRow label="Admin Port" value="8080" />
          <InfoRow label="Bind Address" value="0.0.0.0" />
        </div>
      </InfoCard>

      {/* Data Storage */}
      <InfoCard title="Data Storage" icon={Database} color="bg-yellow-500">
        <div className="space-y-2">
          <InfoRow label="Mappings Directory" value="./wiremock/mappings" />
          <InfoRow label="Files Directory" value="./wiremock/__files" />
          <InfoRow label="Extensions Directory" value="./wiremock/extensions" />
          <InfoRow label="Recordings Volume" value="wiremock-data" />
        </div>
      </InfoCard>

      {/* Global Settings Management */}
      <InfoCard title="Global Settings Management" icon={SettingsIcon} color="bg-indigo-500">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Response Delay Type</label>
            <select
              value={delaySettings.type}
              onChange={(e) => setDelaySettings(prev => ({ ...prev, type: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="fixed">Fixed Delay</option>
              <option value="lognormal">Log Normal Distribution</option>
              <option value="uniform">Uniform Distribution</option>
            </select>
          </div>
          
          {delaySettings.type === 'fixed' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Delay (milliseconds)</label>
              <input
                type="number"
                value={delaySettings.milliseconds}
                onChange={(e) => setDelaySettings(prev => ({ ...prev, milliseconds: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="500"
              />
            </div>
          )}
          
          {delaySettings.type === 'lognormal' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Median (ms)</label>
                <input
                  type="number"
                  value={delaySettings.median}
                  onChange={(e) => setDelaySettings(prev => ({ ...prev, median: parseInt(e.target.value) || 1000 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="1000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sigma</label>
                <input
                  type="number"
                  step="0.1"
                  value={delaySettings.sigma}
                  onChange={(e) => setDelaySettings(prev => ({ ...prev, sigma: parseFloat(e.target.value) || 0.5 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="0.5"
                />
              </div>
            </div>
          )}
          
          {delaySettings.type === 'uniform' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Lower Bound (ms)</label>
                <input
                  type="number"
                  value={delaySettings.lower}
                  onChange={(e) => setDelaySettings(prev => ({ ...prev, lower: parseInt(e.target.value) || 500 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Upper Bound (ms)</label>
                <input
                  type="number"
                  value={delaySettings.upper}
                  onChange={(e) => setDelaySettings(prev => ({ ...prev, upper: parseInt(e.target.value) || 2000 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="2000"
                />
              </div>
            </div>
          )}
          
          <button
            onClick={handleUpdateGlobalSettings}
            disabled={isUpdatingSettings}
            className="w-full bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
          >
            {isUpdatingSettings ? 'Updating...' : 'Update Global Settings'}
          </button>
        </div>
      </InfoCard>

      {/* Server Control */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InfoCard title="Server Control" icon={Power} color="bg-red-500">
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Use with caution. This will shut down the Wiremock server.
            </p>
            <button
              onClick={() => setShowShutdownConfirm(true)}
              className="w-full bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Shutdown Server
            </button>
          </div>
        </InfoCard>

        <InfoCard title="Reset Operations" icon={RefreshCw} color="bg-orange-500">
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Reset mappings and request journal to default state.
            </p>
            <button
              onClick={handleResetAll}
              className="w-full bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
            >
              Reset All
            </button>
          </div>
        </InfoCard>
      </div>

      {/* Environment Variables */}
      <InfoCard title="Environment Configuration" icon={Info} color="bg-indigo-500">
        <div className="space-y-2">
          <InfoRow 
            label="WIREMOCK_OPTS" 
            value="--verbose --global-response-templating" 
            type="code"
          />
          <InfoRow 
            label="Container Name" 
            value="wiremock-server" 
          />
          <InfoRow 
            label="Image" 
            value="wiremock/wiremock:3.4.2" 
          />
        </div>
      </InfoCard>

      {/* Shutdown Confirmation Modal */}
      {showShutdownConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className="p-3 rounded-full bg-red-100">
                  <Power className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 ml-3">Confirm Shutdown</h3>
              </div>
              <p className="text-gray-600 mb-6">
                Are you sure you want to shutdown the Wiremock server? This action cannot be undone.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowShutdownConfirm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleShutdown}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                >
                  Shutdown
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
