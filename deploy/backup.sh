#!/usr/bin/env bash
# Daily PostgreSQL backup for asharibkamal.com. Installed to /opt/asharibkamal/backup.sh and run by
# /etc/cron.d/asharibkamal-backup. Keeps 14 days of compressed dumps in /opt/asharibkamal/backups.
# Restore: gunzip -c FILE | docker exec -i asharibkamal-db psql -U asharibkamal -d asharibkamal
set -euo pipefail
DIR=/opt/asharibkamal/backups
mkdir -p "$DIR"
chmod 700 "$DIR"
FILE="$DIR/asharibkamal-$(date +%Y-%m-%d_%H%M).sql.gz"
docker exec asharibkamal-db pg_dump -U asharibkamal -d asharibkamal --no-owner | gzip -9 > "$FILE.tmp"
mv "$FILE.tmp" "$FILE"
chmod 600 "$FILE"
find "$DIR" -name 'asharibkamal-*.sql.gz' -mtime +14 -delete
echo "backup ok: $FILE ($(du -h "$FILE" | cut -f1))"
