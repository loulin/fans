#!/bin/bash

# Database Restore Script for Fans Platform
# This script restores a PostgreSQL backup using pg_restore

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$(dirname "$(dirname "$SCRIPT_DIR")")")"
BACKUP_DIR="${PROJECT_ROOT}/backups/database"
LOG_FILE="${BACKUP_DIR}/restore.log"

# Default configuration (can be overridden by environment variables)
DB_HOST=${DATABASE_HOST:-localhost}
DB_PORT=${DATABASE_PORT:-5433}
DB_NAME=${DATABASE_NAME:-fans_platform}
DB_USER=${DATABASE_USERNAME:-postgres}
DB_PASSWORD=${DATABASE_PASSWORD:-password}

# Logging function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# Show usage information
usage() {
    echo "Usage: $0 [BACKUP_FILE]"
    echo ""
    echo "Options:"
    echo "  BACKUP_FILE    Path to backup file (optional, will show available backups if not provided)"
    echo ""
    echo "Environment Variables:"
    echo "  DATABASE_HOST      Database host (default: localhost)"
    echo "  DATABASE_PORT      Database port (default: 5433)"
    echo "  DATABASE_NAME      Database name (default: fans_platform)"
    echo "  DATABASE_USERNAME  Database username (default: postgres)"
    echo "  DATABASE_PASSWORD  Database password (default: password)"
    echo ""
    echo "Examples:"
    echo "  $0                                          # Show available backups"
    echo "  $0 fans_platform_backup_20231205_143000.sql # Restore specific backup"
    echo "  $0 /path/to/backup.sql                      # Restore from specific path"
}

# List available backups
list_backups() {
    log "Available backups in $BACKUP_DIR:"
    
    if [ ! -d "$BACKUP_DIR" ]; then
        log "Backup directory does not exist: $BACKUP_DIR"
        return 1
    fi
    
    # Find all backup files
    BACKUP_FILES=$(find "$BACKUP_DIR" -name "fans_platform_backup_*.sql" -type f | sort -r)
    
    if [ -z "$BACKUP_FILES" ]; then
        log "No backup files found"
        return 1
    fi
    
    echo ""
    echo "Available backups:"
    echo "=================="
    
    local count=1
    for backup in $BACKUP_FILES; do
        local filename=$(basename "$backup")
        local size=$(du -h "$backup" | cut -f1)
        local date=$(stat -f "%Sm" -t "%Y-%m-%d %H:%M:%S" "$backup" 2>/dev/null || date -r "$backup" "+%Y-%m-%d %H:%M:%S" 2>/dev/null || echo "Unknown")
        
        echo "$count) $filename"
        echo "   Size: $size"
        echo "   Date: $date"
        echo ""
        
        ((count++))
    done
}

# Verify backup file
verify_backup_file() {
    local backup_file="$1"
    
    # Check if file exists
    if [ ! -f "$backup_file" ]; then
        log "ERROR: Backup file not found: $backup_file"
        return 1
    fi
    
    # Check if file is readable
    if [ ! -r "$backup_file" ]; then
        log "ERROR: Cannot read backup file: $backup_file"
        return 1
    fi
    
    # Check if file is not empty
    if [ ! -s "$backup_file" ]; then
        log "ERROR: Backup file is empty: $backup_file"
        return 1
    fi
    
    # Verify backup integrity
    if ! pg_restore --list "$backup_file" > /dev/null 2>&1; then
        log "ERROR: Invalid backup file format: $backup_file"
        return 1
    fi
    
    log "Backup file verification passed: $backup_file"
    return 0
}

# Confirm restore operation
confirm_restore() {
    local backup_file="$1"
    
    echo ""
    echo "WARNING: This will restore the database and may overwrite existing data!"
    echo ""
    echo "Database: $DB_NAME on $DB_HOST:$DB_PORT"
    echo "Backup file: $(basename "$backup_file")"
    echo ""
    echo -n "Are you sure you want to continue? (yes/no): "
    
    read -r confirmation
    
    if [ "$confirmation" != "yes" ]; then
        log "Restore operation cancelled by user"
        exit 0
    fi
}

# Perform database restore
perform_restore() {
    local backup_file="$1"
    
    log "Starting database restore..."
    log "Database: $DB_NAME on $DB_HOST:$DB_PORT"
    log "Backup file: $(basename "$backup_file")"
    
    # Set password for pg_restore
    export PGPASSWORD="$DB_PASSWORD"
    
    # Perform restore with pg_restore
    if pg_restore \
        --host="$DB_HOST" \
        --port="$DB_PORT" \
        --username="$DB_USER" \
        --dbname="$DB_NAME" \
        --verbose \
        --no-password \
        --clean \
        --if-exists \
        --single-transaction \
        "$backup_file"; then
        
        log "Database restore completed successfully"
        return 0
    else
        log "ERROR: Database restore failed!"
        return 1
    fi
}

# Main function
main() {
    local backup_file="$1"
    
    # Show usage if help requested
    if [ "$backup_file" = "-h" ] || [ "$backup_file" = "--help" ]; then
        usage
        exit 0
    fi
    
    # Check if pg_restore is available
    if ! command -v pg_restore &> /dev/null; then
        log "ERROR: pg_restore command not found. Please install PostgreSQL client tools."
        exit 1
    fi
    
    # If no backup file specified, list available backups
    if [ -z "$backup_file" ]; then
        list_backups
        echo ""
        echo "Usage: $0 [BACKUP_FILE]"
        echo "Run '$0 --help' for more information."
        exit 0
    fi
    
    # If backup file is just a filename, look for it in backup directory
    if [[ ! "$backup_file" =~ / ]]; then
        backup_file="$BACKUP_DIR/$backup_file"
    fi
    
    log "=== Starting database restore process ==="
    
    if verify_backup_file "$backup_file"; then
        confirm_restore "$backup_file"
        
        if perform_restore "$backup_file"; then
            log "=== Restore process completed successfully ==="
        else
            log "=== Restore process failed ==="
            exit 1
        fi
    else
        log "=== Restore process aborted due to backup file verification failure ==="
        exit 1
    fi
}

# Run main function
main "$@"