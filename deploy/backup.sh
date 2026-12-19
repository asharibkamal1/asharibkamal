#!/usr/bin/env bash
# Daily PostgreSQL backup for asharibkamal.com. Installed to /opt/asharibkamal/backup.sh, run by
# /etc/cron.d/asharibkamal-backup at 03:15 server time.
#  1. pg_dump → gzip → encrypt (AES-256, key BACKUP_ENCRYPTION_KEY in .env)
#  2. keep 14 days on the server in /opt/asharibkamal/backups
#  3. upload to Cloudflare R2 (off the server) with the rclone Docker image; R2 keeps 30 days
#  4. on any failure, email an alert (Resend) and exit non-zero
# Restore: see deploy/RESTORE.md.
set -euo pipefail
ROOT=/opt/asharibkamal
DIR=$ROOT/backups
ENV=$ROOT/.env
env_get() { grep -m1 "^$1=" "$ENV" | cut -d= -f2- || true; }

alert() {
  local msg="$1" key to from
  key=$(env_get RESEND_API_KEY); to=$(env_get ADMIN_EMAIL); [ -n "$to" ] || to=$(env_get CONTACT_TO_EMAIL); from=$(env_get CONTACT_FROM_EMAIL)
  [ -n "$key" ] && [ -n "$to" ] || return 0
  curl -s -m 15 -o /dev/null https://api.resend.com/emails -H "Authorization: Bearer $key" -H "Content-Type: application/json" \
    -d "{\"from\":\"${from:-onboarding@resend.dev}\",\"to\":[\"$to\"],\"subject\":\"[asharibkamal.com alert] Backup failed\",\"text\":\"$msg Check /opt/asharibkamal/backup.log on the server.\"}" || true
}
trap 'alert "The nightly database backup failed at line $LINENO."' ERR

mkdir -p "$DIR"; chmod 700 "$DIR"
STAMP=$(date +%Y-%m-%d_%H%M)
FILE="$DIR/asharibkamal-$STAMP.sql.gz.enc"
PASS=$(env_get BACKUP_ENCRYPTION_KEY)
[ -n "$PASS" ] || { echo "BACKUP_ENCRYPTION_KEY missing in .env" >&2; false; }

docker exec asharibkamal-db pg_dump -U asharibkamal -d asharibkamal --no-owner \
  | gzip -9 \
  | BACKUP_PASS="$PASS" openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:BACKUP_PASS > "$FILE.tmp"
mv "$FILE.tmp" "$FILE"; chmod 600 "$FILE"
# Sanity check: the file decrypts and is a complete gzip stream.
BACKUP_PASS="$PASS" openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:BACKUP_PASS -in "$FILE" | gzip -t
find "$DIR" -name 'asharibkamal-*.sql.gz*' -mtime +14 -delete
echo "$(date -Is) local backup ok: $FILE ($(du -h "$FILE" | cut -f1))"

# --- Off-server copy (Cloudflare R2) ---
R2_ACCOUNT_ID=$(env_get R2_ACCOUNT_ID); R2_BUCKET=$(env_get R2_BUCKET)
if [ -z "$R2_ACCOUNT_ID" ] || [ -z "$R2_BUCKET" ]; then
  echo "R2 not configured yet — backup kept on this server only."
  exit 0
fi
rclone() {
  docker run --rm -v "$DIR:/backups:ro" \
    -e RCLONE_CONFIG_R2_TYPE=s3 -e RCLONE_CONFIG_R2_PROVIDER=Cloudflare \
    -e RCLONE_CONFIG_R2_ACCESS_KEY_ID="$(env_get R2_ACCESS_KEY_ID)" \
    -e RCLONE_CONFIG_R2_SECRET_ACCESS_KEY="$(env_get R2_SECRET_ACCESS_KEY)" \
    -e RCLONE_CONFIG_R2_ENDPOINT="https://$R2_ACCOUNT_ID.r2.cloudflarestorage.com" \
    -e RCLONE_CONFIG_R2_NO_CHECK_BUCKET=true \
    rclone/rclone:1.68 "$@"
}
rclone copyto "/backups/$(basename "$FILE")" "r2:$R2_BUCKET/db/$(basename "$FILE")"
rclone delete --min-age 30d "r2:$R2_BUCKET/db/"
echo "$(date -Is) uploaded to R2: $R2_BUCKET/db/$(basename "$FILE")"
