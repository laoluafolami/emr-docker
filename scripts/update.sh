#!/bin/bash
# Update the EMR application

echo "Updating Patient EMR Application..."

# Pull latest code (if using git)
git pull origin main

# Rebuild and restart services
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build

echo "Application updated successfully!"