#!/bin/bash
# Backup the database

echo "Creating database backup..."

# Create backup directory
mkdir -p backups

# Create backup filename with timestamp
BACKUP_FILE="backups/emr-backup-$(date +%Y%m%d-%H%M%S).sql"

# Create database backup
docker compose exec -T database pg_dump -U emr_user patient_emr_db > "$BACKUP_FILE"

echo "Backup created: $BACKUP_FILE"

# Keep only last 7 backups
find backups/ -name "emr-backup-*.sql" -type f -mtime +7 -delete

echo "Backup completed successfully!"