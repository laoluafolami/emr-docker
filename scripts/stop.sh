#!/bin/bash
# Stop the EMR application

echo "Stopping Patient EMR Application..."

# Stop all services
docker compose down

echo "Application stopped successfully!"