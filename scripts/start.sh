#!/bin/bash
# Start the EMR application

echo "Starting Patient EMR Application..."

# Start services in production mode
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d

echo "Waiting for services to start..."
sleep 10

# Check service status
docker compose ps

echo "Application started successfully!"
echo "Access your application at: http://$(curl -s ifconfig.me)"