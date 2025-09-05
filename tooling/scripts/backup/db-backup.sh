#!/bin/bash

# Database Backup Script for Fans Platform
# This script creates a PostgreSQL backup using pg_dump

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$(dirname "$(dirname "$SCRIPT_DIR")")")"
BACKUP_DIR="${PROJECT_ROOT}/backups/database"
LOG_FILE="${BACKUP_DIR}/backup.log"

# Default configuration (can be overridden by environment variables)
DB_HOST=${DATABASE_HOST:-localhost}
DB_PORT=${DATABASE_PORT:-5433}
DB_NAME=${DATABASE_NAME:-fans_platform}
DB_USER=${DATABASE_USERNAME:-postgres}
DB_PASSWORD=${DATABASE_PASSWORD:-password}
BACKUP_RETENTION_DAYS=${BACKUP_RETENTION_DAYS:-7}

# Timestamp for backup filename
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILENAME="fans_platform_backup_${TIMESTAMP}.sql"
BACKUP_PATH="${BACKUP_DIR}/${BACKUP_FILENAME}"

# Logging function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# Create backup directory if it doesn't exist
create_backup_dir() {
    if [ ! -d "$BACKUP_DIR" ]; then
        mkdir -p "$BACKUP_DIR"
        log "Created backup directory: $BACKUP_DIR"
    fi
}

# Perform database backup
perform_backup() {
    log "Starting database backup..."
    log "Database: $DB_NAME on $DB_HOST:$DB_PORT"
    log "Backup file: $BACKUP_FILENAME"

    # Set password for pg_dump
    export PGPASSWORD="$DB_PASSWORD"

    # Perform backup with pg_dump
    if pg_dump \
        --host="$DB_HOST" \
        --port="$DB_PORT" \
        --username="$DB_USER" \
        --dbname="$DB_NAME" \
        --verbose \
        --no-password \
        --format=custom \
        --compress=9 \
        --file="$BACKUP_PATH" \
        --exclude-table-data='public.migrations'; then
        
        log "Database backup completed successfully: $BACKUP_PATH"
        
        # Get backup file size
        BACKUP_SIZE=$(du -h "$BACKUP_PATH" | cut -f1)
        log "Backup file size: $BACKUP_SIZE"
        
        return 0
    else
        log "ERROR: Database backup failed!"
        return 1
    fi
}

# Clean old backups
cleanup_old_backups() {
    log "Cleaning up backups older than $BACKUP_RETENTION_DAYS days..."
    
    # Find and delete backups older than retention period
    find "$BACKUP_DIR" -name "fans_platform_backup_*.sql" -mtime +$BACKUP_RETENTION_DAYS -delete
    
    # Log current backup count
    BACKUP_COUNT=$(find "$BACKUP_DIR" -name "fans_platform_backup_*.sql" | wc -l)
    log "Current backup count: $BACKUP_COUNT"
}

# Verify backup integrity
verify_backup() {
    log "Verifying backup integrity..."
    
    # Check if backup file exists and is not empty
    if [ ! -f "$BACKUP_PATH" ]; then
        log "ERROR: Backup file not found: $BACKUP_PATH"
        return 1
    fi
    
    if [ ! -s "$BACKUP_PATH" ]; then
        log "ERROR: Backup file is empty: $BACKUP_PATH"
        return 1
    fi
    
    # Try to list the contents of the backup
    if pg_restore --list "$BACKUP_PATH" > /dev/null 2>&1; then
        log "Backup integrity verification passed"
        return 0
    else
        log "ERROR: Backup integrity verification failed"
        return 1
    fi
}

# Main function
main() {
    log "=== Starting database backup process ==="
    
    # Check if pg_dump is available
    if ! command -v pg_dump &> /dev/null; then
        log "ERROR: pg_dump command not found. Please install PostgreSQL client tools."
        exit 1
    fi
    
    create_backup_dir
    
    if perform_backup; then
        if verify_backup; then
            cleanup_old_backups
            log "=== Backup process completed successfully ==="
        else
            log "=== Backup process completed with verification errors ==="
            exit 1
        fi
    else
        log "=== Backup process failed ==="
        exit 1
    fi
}

# Run main function
main "$@"