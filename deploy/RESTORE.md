# Restoring a backup into a test database

Run these on the VPS (`ssh -i ~/.ssh/sahiustaad_vps root@204.57.40.15`). They never touch the live database.

```bash
cd /opt/asharibkamal
# 1. Pick the backup: the newest local one, or download the newest from R2 (if the server is gone, see below).
FILE=$(ls -t backups/asharibkamal-*.sql.gz.enc | head -1); echo "$FILE"

# 2. Start a throw-away Postgres (no ports published, removed when stopped).
docker run -d --rm --name ak-restore-test -e POSTGRES_PASSWORD=test postgres:17-alpine
sleep 8

# 3. Decrypt → unzip → load.
PASS=$(grep -m1 '^BACKUP_ENCRYPTION_KEY=' .env | cut -d= -f2-)
BACKUP_PASS="$PASS" openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:BACKUP_PASS -in "$FILE" \
  | gunzip | docker exec -i ak-restore-test psql -q -U postgres -d postgres -v ON_ERROR_STOP=1

# 4. Compare row counts with the live database.
Q="select 'posts',count(*) from posts union all select 'projects',count(*) from projects union all select 'subscribers',count(*) from subscribers union all select 'contact_messages',count(*) from contact_messages"
echo "--- restored";  docker exec ak-restore-test psql -U postgres -d postgres -Atc "$Q"
echo "--- live";      docker exec asharibkamal-db psql -U asharibkamal -d asharibkamal -Atc "$Q"

# 5. Remove the test database.
docker stop ak-restore-test
```

**Download from R2** (when the server's own copies are gone): use the same `rclone` settings as `backup.sh`, e.g.
`rclone copy r2:$R2_BUCKET/db/<file> /opt/asharibkamal/backups/`, or download it from the Cloudflare dashboard (R2 → bucket → db/).

**Restore into production** (only after a disaster): stop the site (`docker compose stop web`), then load the decrypted dump into a fresh `asharibkamal` database and start the site again.

**Keep `BACKUP_ENCRYPTION_KEY` somewhere off the server** (your password manager). Without it the backups cannot be opened.
