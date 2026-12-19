#!/usr/bin/env bash
# Asks for the R2 and Resend webhook values (input hidden), saves them in .env, restarts the site.
# Leave a value empty to keep the current one. Run: ssh -t root@SERVER /opt/asharibkamal/set-secrets.sh
set -euo pipefail
ENV=/opt/asharibkamal/.env
for k in R2_ACCOUNT_ID R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY R2_BUCKET RESEND_WEBHOOK_SECRET; do
  cur=$(grep -q "^$k=" "$ENV" && echo "already set" || echo "not set")
  read -rsp "$k ($cur) — paste and press Enter, or just Enter to skip: " v; echo
  v=$(printf '%s' "$v" | tr -d '\r' | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')
  [ -z "$v" ] && continue
  sed -i "/^$k=/d" "$ENV"
  printf '%s=%s\n' "$k" "$v" >> "$ENV"
  echo "  saved $k"
done
chmod 600 "$ENV"
cd /opt/asharibkamal && docker compose up -d --force-recreate web >/dev/null 2>&1 && echo "Site restarted with the new values."
