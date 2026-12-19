#!/usr/bin/env bash
# Deploy the committed code (HEAD) to the VPS:
#   upload source → ensure database → run migrations → build image (reads DB) → restart web.
# Usage (from the repo root, Git Bash):  bash deploy/deploy.sh
set -euo pipefail

HOST="${DEPLOY_HOST:-root@204.57.40.15}"
KEY="${DEPLOY_KEY:-$HOME/.ssh/sahiustaad_vps}"
DIR=/opt/asharibkamal
SSH=(ssh -i "$KEY" -o BatchMode=yes "$HOST")

if [ -n "$(git status --porcelain)" ]; then
  echo "Uncommitted changes — commit first so the server gets exactly what's in git." >&2
  exit 1
fi

echo "==> Uploading $(git rev-parse --short HEAD)"
"${SSH[@]}" "mkdir -p $DIR && rm -rf $DIR/src.new && mkdir $DIR/src.new"
git archive --format=tar HEAD | "${SSH[@]}" "tar -x -C $DIR/src.new"
scp -i "$KEY" -o BatchMode=yes -q deploy/docker-compose.yml "$HOST:$DIR/docker-compose.yml"
scp -i "$KEY" -o BatchMode=yes -q deploy/backup.sh deploy/set-secrets.sh "$HOST:$DIR/"

"${SSH[@]}" bash -s <<'REMOTE'
set -euo pipefail
DIR=/opt/asharibkamal
cd "$DIR"
rm -rf src && mv src.new src
chmod 700 backup.sh set-secrets.sh
touch .env && chmod 600 .env

# One-time: generate the database password on the server (never printed or sent anywhere).
if ! grep -q '^POSTGRES_PASSWORD=' .env; then
  PW=$(openssl rand -hex 24)
  {
    echo "# --- Database (generated $(date +%F)) ---"
    echo "POSTGRES_PASSWORD=$PW"
    echo "DATABASE_URL=postgres://asharibkamal:$PW@db:5432/asharibkamal"
    echo "BUILD_DATABASE_URL=postgres://asharibkamal:$PW@127.0.0.1:5433/asharibkamal"
  } >> .env
  echo "==> Generated database credentials in .env"
fi
# One-time: other server-only secrets (never printed). Read them on the server when you need them.
add_secret() { grep -q "^$1=" .env || { echo "$1=$2" >> .env; echo "==> Generated $1 in .env"; }; }
add_secret ADMIN_PATH "manage-$(openssl rand -hex 6)"
add_secret ADMIN_ENCRYPTION_KEY "$(openssl rand -hex 32)"
add_secret BACKUP_ENCRYPTION_KEY "$(openssl rand -hex 32)"

# Read only what the build needs (never source .env: values contain spaces and <>).
export BUILD_DATABASE_URL="$(grep -m1 "^BUILD_DATABASE_URL=" .env | cut -d= -f2-)"

# One-time: daily backup at 03:15 server time.
if [ ! -f /etc/cron.d/asharibkamal-backup ]; then
  echo "15 3 * * * root $DIR/backup.sh >> $DIR/backup.log 2>&1" > /etc/cron.d/asharibkamal-backup
  chmod 644 /etc/cron.d/asharibkamal-backup
  echo "==> Installed daily backup cron"
fi

# Private network shared only by Caddy and this site (keeps the site away from sahiustaad's containers).
docker network inspect asharibkamal_proxy >/dev/null 2>&1 || docker network create asharibkamal_proxy >/dev/null
docker network connect asharibkamal_proxy sahiustaad-prod-caddy-1 2>/dev/null || true
# If sahiustaad redeploys and recreates Caddy, re-attach it within a minute (no-op otherwise).
echo '* * * * * root docker network connect asharibkamal_proxy sahiustaad-prod-caddy-1 >/dev/null 2>&1' > /etc/cron.d/asharibkamal-proxy-net
chmod 644 /etc/cron.d/asharibkamal-proxy-net

echo "==> Starting database"
docker compose up -d db >/dev/null 2>&1 || docker compose up -d db
for i in $(seq 1 30); do
  [ "$(docker inspect -f '{{.State.Health.Status}}' asharibkamal-db 2>/dev/null)" = healthy ] && break
  sleep 2
done
[ "$(docker inspect -f '{{.State.Health.Status}}' asharibkamal-db)" = healthy ] || { echo "database not healthy" >&2; exit 1; }

echo "==> Running migrations"
cd src
docker build -q --target migrator -t asharibkamal-migrator . >/dev/null
docker run --rm --network host -e DATABASE_URL="$BUILD_DATABASE_URL" asharibkamal-migrator

echo "==> Building image (pre-renders pages from the database)"
docker build -q --network host --secret id=database_url,env=BUILD_DATABASE_URL --build-arg BUILD_ID="$(date +%s)" -t asharibkamal-web:latest . >/dev/null

echo "==> Restarting site"
cd "$DIR"
docker compose up -d --remove-orphans web
docker image prune -f >/dev/null
REMOTE

echo "==> Waiting for health check"
for i in $(seq 1 30); do
  status=$("${SSH[@]}" "docker inspect -f '{{.State.Health.Status}}' asharibkamal-web" 2>/dev/null || true)
  [ "$status" = "healthy" ] && echo "Deployed and healthy." && exit 0
  sleep 3
done
echo "Container did not become healthy — check: docker logs asharibkamal-web" >&2
exit 1
