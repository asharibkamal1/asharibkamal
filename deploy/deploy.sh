#!/usr/bin/env bash
# Deploy the committed code (HEAD) to the VPS: upload source, build the image there, restart the container.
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
"${SSH[@]}" "mkdir -p $DIR/src && rm -rf $DIR/src.new && mkdir $DIR/src.new"
git archive --format=tar HEAD | "${SSH[@]}" "tar -x -C $DIR/src.new"
scp -i "$KEY" -o BatchMode=yes -q deploy/docker-compose.yml "$HOST:$DIR/docker-compose.yml"

echo "==> Building image on the server"
"${SSH[@]}" "set -e; rm -rf $DIR/src && mv $DIR/src.new $DIR/src && cd $DIR/src && docker build -q -t asharibkamal-web:latest . >/dev/null"

echo "==> Restarting container"
"${SSH[@]}" "set -e; cd $DIR && touch .env && docker compose up -d --remove-orphans && docker image prune -f >/dev/null"

echo "==> Waiting for health check"
for i in $(seq 1 30); do
  status=$("${SSH[@]}" "docker inspect -f '{{.State.Health.Status}}' asharibkamal-web" 2>/dev/null || true)
  [ "$status" = "healthy" ] && echo "Deployed and healthy." && exit 0
  sleep 3
done
echo "Container did not become healthy — check: docker logs asharibkamal-web" >&2
exit 1
