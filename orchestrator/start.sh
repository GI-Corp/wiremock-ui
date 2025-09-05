#!/bin/bash

# WireMock Development Environment Startup Script

set -e

echo "🚀 Starting WireMock development environment..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ docker-compose is not installed. Please install it first."
    exit 1
fi

# Create directories if they don't exist
mkdir -p wiremock/{mappings,__files,extensions}

echo "📁 Created directory structure"

# Start services
echo "🐳 Starting Docker services..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check service status
echo "📊 Service status:"
docker-compose ps

echo ""
echo "✅ WireMock is ready!"
echo ""
echo "🌐 Access URLs:"
echo "   WireMock API:        http://localhost:8080"
echo "   WireMock Admin:      http://localhost:8081"
echo "   WireMock UI:         http://localhost:3000"
echo ""
echo "📚 Example API call:"
echo "   curl http://localhost:8080/api/example"
echo ""
echo "🛑 To stop services: docker-compose down"
echo "📝 To view logs: docker-compose logs -f wiremock"
