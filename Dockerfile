# syntax=docker/dockerfile:1.10
# Production image for asharibkamal.com (Next.js standalone server).
# Built on the VPS by deploy/deploy.sh, which also runs the `migrator` target first.

FROM node:22-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci

# Applies database migrations (and seeds an empty database). Run with --network host.
FROM deps AS migrator
COPY db ./db
COPY scripts/db-migrate.mjs ./scripts/db-migrate.mjs
CMD ["node", "scripts/db-migrate.mjs"]

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Canonical URL baked into metadata, sitemap and social cards at build time.
ARG NEXT_PUBLIC_SITE_URL=https://asharibkamal.com
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
# Pages are pre-rendered from the database, so the build reads it. The connection string is passed
# as a BuildKit secret: available during this step only, never stored in the image or its history.
# Changes on every deploy so pages are always rebuilt from the current database, even when the code
# is unchanged (otherwise Docker would reuse the cached build output).
ARG BUILD_ID=manual
RUN --mount=type=secret,id=database_url,env=DATABASE_URL echo "build $BUILD_ID" && npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup -S nodejs -g 1001 && adduser -S nextjs -u 1001 -G nodejs
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nodejs /app/public ./public
# Admin helper scripts: send-test-email.mjs and admin-login-link.mjs (see the runbook).
COPY --from=build --chown=nextjs:nodejs /app/scripts/send-test-email.mjs /app/scripts/admin-login-link.mjs ./scripts/
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/robots.txt >/dev/null || exit 1
CMD ["node", "server.js"]
