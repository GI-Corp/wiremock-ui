# WireMock Local Development Setup

This directory contains a complete WireMock setup for local development using Docker Compose.

## Services

### 1. WireMock Server
- **Port**: 8080 (API), 8081 (Admin API)
- **Image**: wiremock/wiremock:3.4.2
- **Features**: 
  - Global response templating enabled
  - Verbose logging
  - Persistent storage for recordings
  - Health checks

### 2. WireMock UI (Optional)
- **Port**: 3000
- **Image**: wiremock/wiremock-ui:latest
- **Features**: Web-based interface for managing WireMock

## Quick Start

1. **Start the services:**
   ```bash
   docker-compose up -d
   ```

2. **Check if services are running:**
   ```bash
   docker-compose ps
   ```

3. **View logs:**
   ```bash
   docker-compose logs -f wiremock
   ```

4. **Stop the services:**
   ```bash
   docker-compose down
   ```

## Directory Structure

```
wiremock/
├── mappings/          # WireMock mapping files (JSON)
├── __files/           # Static response files
├── extensions/        # Custom WireMock extensions (JAR files)
└── recordings/        # Request/response recordings (persistent volume)
```

## Usage Examples

### 1. Test the example endpoint:
```bash
curl http://localhost:8080/api/example
```

### 2. Test other example endpoints:
```bash
curl http://localhost:8080/api/users
curl http://localhost:8080/api/error
```

### 2. Check WireMock admin API:
```bash
curl http://localhost:8081/__admin/mappings
```

### 3. Create a new stub via admin API:
```bash
curl -X POST http://localhost:8081/__admin/mappings \
  -H "Content-Type: application/json" \
  -d '{
    "request": {
      "method": "POST",
      "url": "/api/users"
    },
    "response": {
      "status": 201,
      "body": "User created successfully"
    }
  }'
```

### 4. Access WireMock UI:
Open http://localhost:3000 in your browser

## Configuration Options

### Environment Variables
- `WIREMOCK_OPTS`: Additional WireMock command line options
- `WIREMOCK_URL`: URL for the WireMock UI to connect to

### Volume Mounts
- **Mappings**: Read-only mount for stub definitions
- **Files**: Read-only mount for static response files
- **Extensions**: Read-only mount for custom extensions
- **Recordings**: Persistent volume for request/response logs

## Health Checks

The WireMock service includes health checks that verify the admin API is responding:
- **Interval**: 30 seconds
- **Timeout**: 10 seconds
- **Retries**: 3
- **Start Period**: 40 seconds

## Troubleshooting

### Common Issues

1. **Port conflicts**: Ensure ports 8080, 8081, and 3000 are available
2. **Permission issues**: Check file permissions for mounted volumes
3. **Health check failures**: Wait for the initial startup period (40s)

### Useful Commands

```bash
# Reset WireMock state
curl -X POST http://localhost:8081/__admin/reset

# View all stubs
curl http://localhost:8081/__admin/mappings

# View request journal
curl http://localhost:8081/__admin/requests

# Clear request journal
curl -X DELETE http://localhost:8081/__admin/requests
```

## Development Workflow

1. **Add new stubs**: Create JSON files in `mappings/` directory
   - **Important**: Each mapping must have a unique UUID in the `id` field
   - Use `./generate-uuid.sh` to generate valid UUIDs
2. **Add static responses**: Place files in `__files/` directory
3. **Restart services**: `docker-compose restart wiremock`
4. **Test endpoints**: Use curl or your preferred HTTP client
5. **Monitor requests**: Check the admin API or UI for request logs

## Advanced Features

- **Response Templating**: Uses Handlebars templating for dynamic responses
- **Request Matching**: Supports complex request matching patterns
- **Response Delays**: Can simulate network latency
- **Fault Injection**: Can simulate various error conditions
- **Webhook Support**: Can trigger external services on requests

## UUID Requirements

WireMock requires each mapping to have a unique UUID in the `id` field. The UUID must follow the standard 36-character format:
```
550e8400-e29b-41d4-a716-446655440000
```

**Generate UUIDs using:**
- `./generate-uuid.sh` - Local UUID generator
- Online generators like https://www.uuidgenerator.net/
- System tools: `uuidgen` (macOS/Linux) or `python -c "import uuid; print(uuid.uuid4())"`

## JSON Structure Requirements

**Important**: WireMock expects the response body to be a JSON string, not a JSON object. Use escaped JSON:

✅ **Correct** (JSON string):
```json
"body": "{\"message\":\"Hello\",\"status\":\"success\"}"
```

❌ **Incorrect** (JSON object):
```json
"body": {
  "message": "Hello",
  "status": "success"
}
```
