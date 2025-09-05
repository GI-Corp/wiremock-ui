import React, { useState, useEffect } from 'react';
import { FileText, Upload, Download, Trash2, Folder, File, Plus, RefreshCw } from 'lucide-react';
import { wiremockEndpoints } from '../services/wiremockApi';

const Files = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileContent, setFileContent] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await wiremockEndpoints.getAllFiles();
      setFiles(response.data || []);
    } catch (err) {
      setError('Failed to fetch files');
      console.error('Files error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (fileName) => {
    try {
      setSelectedFile(fileName);
      setFileContent('');
      
      const response = await wiremockEndpoints.getFileById(fileName);
      setFileContent(response.data);
    } catch (err) {
      setError('Failed to fetch file content: ' + err.message);
      console.error('File content error:', err);
    }
  };

  const handleFileDelete = async (fileName) => {
    if (window.confirm(`Are you sure you want to delete "${fileName}"?`)) {
      try {
        await wiremockEndpoints.deleteFileById(fileName);
        alert('File deleted successfully!');
        fetchFiles();
        if (selectedFile === fileName) {
          setSelectedFile(null);
          setFileContent('');
        }
      } catch (err) {
        setError('Failed to delete file: ' + err.message);
        console.error('Delete file error:', err);
      }
    }
  };

  const handleFileUpload = async () => {
    if (!uploadFile) {
      alert('Please select a file to upload');
      return;
    }

    try {
      setIsUploading(true);
      setError(null);
      
      const formData = new FormData();
      formData.append('file', uploadFile);
      
      await wiremockEndpoints.updateFileById(uploadFile.name, formData);
      alert('File uploaded successfully!');
      fetchFiles();
      setUploadFile(null);
    } catch (err) {
      setError('Failed to upload file: ' + err.message);
      console.error('Upload error:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const downloadFile = (fileName) => {
    // Create a blob and download the file
    const blob = new Blob([fileContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getFileIcon = (fileName) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'json':
        return <FileText className="h-5 w-5 text-blue-500" />;
      case 'xml':
        return <FileText className="h-5 w-5 text-orange-500" />;
      case 'txt':
        return <FileText className="h-5 w-5 text-gray-500" />;
      case 'md':
        return <FileText className="h-5 w-5 text-green-500" />;
      default:
        return <File className="h-5 w-5 text-gray-400" />;
    }
  };

  const FileCard = ({ fileName }) => (
    <div 
      className={`bg-white rounded-lg shadow p-4 cursor-pointer transition-all hover:shadow-md border-2 ${
        selectedFile === fileName ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
      }`}
      onClick={() => handleFileSelect(fileName)}
    >
      <div className="flex items-center space-x-3">
        {getFileIcon(fileName)}
        <div className="flex-1">
          <h3 className="font-medium text-gray-900 truncate">{fileName}</h3>
          <p className="text-sm text-gray-500">
            {fileName.split('.').pop()?.toUpperCase()} file
          </p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              downloadFile(fileName);
            }}
            className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
            title="Download"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleFileDelete(fileName);
            }}
            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Files Management</h1>
        <div className="flex space-x-3">
          <button
            onClick={fetchFiles}
            className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-5 w-5 text-red-400">⚠</div>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* File Upload */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload File</h3>
        <div className="flex items-center space-x-4">
          <input
            type="file"
            onChange={(e) => setUploadFile(e.target.files[0])}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            accept=".json,.xml,.txt,.md"
          />
          <button
            onClick={handleFileUpload}
            disabled={!uploadFile || isUploading}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
          >
            <Upload className="h-4 w-4" />
            <span>{isUploading ? 'Uploading...' : 'Upload'}</span>
          </button>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Supported formats: JSON, XML, TXT, MD
        </p>
      </div>

      {/* Files Grid and Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Files List */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Files</h3>
          {files.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <Folder className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500 text-lg">No files found</p>
              <p className="text-gray-400">Upload a file to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {files.map((fileName) => (
                <FileCard key={fileName} fileName={fileName} />
              ))}
            </div>
          )}
        </div>

        {/* File Content */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">File Content</h3>
          {selectedFile ? (
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-gray-900">{selectedFile}</h4>
                <button
                  onClick={() => downloadFile(selectedFile)}
                  className="flex items-center space-x-2 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span>Download</span>
                </button>
              </div>
              <div className="bg-gray-50 rounded p-4 max-h-96 overflow-y-auto">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono">
                  {fileContent}
                </pre>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500 text-lg">No file selected</p>
              <p className="text-gray-400">Click on a file to view its content</p>
            </div>
          )}
        </div>
      </div>

      {/* Help Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">About Files Management</h3>
        <div className="prose text-sm text-gray-600">
          <p className="mb-3">
            The Files section allows you to manage files used by Wiremock stubs, including:
          </p>
          
          <ul className="list-disc list-inside space-y-2 mb-4">
            <li><strong>Response Files:</strong> JSON, XML, or text files containing response bodies</li>
            <li><strong>Configuration Files:</strong> Stub mapping definitions and settings</li>
            <li><strong>Documentation:</strong> Markdown files for API documentation</li>
          </ul>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">File Operations:</h4>
              <ul className="space-y-1 text-sm">
                <li>• Upload new files</li>
                <li>• View file contents</li>
                <li>• Download files</li>
                <li>• Delete files</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Use Cases:</h4>
              <ul className="space-y-1 text-sm">
                <li>• Store large response bodies</li>
                <li>• Manage stub configurations</li>
                <li>• Version control your mocks</li>
                <li>• Share mock data</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Files;
