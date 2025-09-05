# Wiremock UI

A custom React-based user interface for managing and monitoring Wiremock mock APIs.

## Features

- **Dashboard**: Overview of mappings, requests, and system statistics
- **Mappings Management**: View, create, edit, and delete API mappings
- **Request Monitoring**: Real-time monitoring of incoming requests and responses
- **System Settings**: View system information and manage global settings
- **Modern UI**: Responsive design with Tailwind CSS and Lucide icons

## Screenshots

The UI provides a clean, modern interface for:
- Monitoring API mappings and their status
- Tracking incoming requests in real-time
- Managing Wiremock configuration
- Viewing system health and performance metrics

## Technology Stack

- **Frontend**: React 18 with React Router
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Build Tool**: Create React App
- **Container**: Docker with Nginx

## API Integration

The UI integrates with Wiremock's REST API endpoints:

- `/__admin/mappings` - Manage API mappings
- `/__admin/requests` - Monitor incoming requests
- `/__admin/system-info` - System information
- `/__admin/settings` - Global configuration
- `/__admin/health` - Health checks

## Getting Started

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)

### Running with Docker Compose

1. Navigate to the orchestrator directory:
   ```bash
   cd orchestrator
   ```

2. Start the services:
   ```bash
   docker-compose up -d
   ```

3. Access the UI at: http://localhost:3000

### Local Development

1. Install dependencies:
   ```bash
   cd wiremock-ui
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

3. The app will open at http://localhost:3000

## Project Structure

```
wiremock-ui/
├── public/                 # Static files
├── src/
│   ├── components/         # Reusable UI components
│   ├── pages/             # Page components
│   ├── services/          # API service layer
│   ├── App.js            # Main app component
│   └── index.js          # Entry point
├── Dockerfile             # Docker configuration
├── nginx.conf            # Nginx configuration
├── package.json          # Dependencies and scripts
└── tailwind.config.js    # Tailwind CSS configuration
```

## Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## Configuration

### Environment Variables

- `REACT_APP_WIREMOCK_URL` - Wiremock server URL (default: http://localhost:8080)

### Docker Configuration

The UI is configured to run on port 3000 and automatically connects to the Wiremock service within the Docker network.

## Features in Detail

### Dashboard
- Real-time statistics for mappings and requests
- Quick action buttons for common tasks
- System information display

### Mappings
- List all active API mappings
- Search and filter capabilities
- View mapping details in JSON format
- Delete mappings with confirmation

### Requests
- Monitor all incoming requests
- Separate view for unmatched requests
- Request details including headers and response data
- Auto-refresh every 5 seconds

### Settings
- System information and version details
- Global Wiremock configuration
- Network and storage information
- Server shutdown capability

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is part of the Wiremock UI project and follows the same licensing terms.

## Support

For issues and questions:
1. Check the Wiremock documentation
2. Review the API endpoints at http://localhost:8080/__admin/docs/swagger
3. Check the browser console for error messages
4. Verify Wiremock service is running and healthy
