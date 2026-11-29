# API image: compiles in a build stage and ships only dist and production dependencies
FROM node:24-bookworm-slim AS base
# Enable pnpm at the version pinned in package.json
RUN corepack enable && corepack prepare pnpm@12.9.1 --activate
WORKDIR /app

# Workspace manifests, shared by the install stages
FROM base AS manifests
# argon2 ships prebuilt binaries for glibc (x64 and arm64); the toolchain is the
# fallback that lets node-gyp compile it from source when no prebuild matches.
# It lives in the build stages only and never reaches the runtime image.
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/contracts/package.json packages/contracts/

# Production dependencies of the API and its internal package (argon2 is built here)
FROM manifests AS prod-deps
RUN pnpm install --frozen-lockfile --prod --filter @ankari/api...

# Compile contracts and the API
FROM manifests AS build
RUN pnpm install --frozen-lockfile --filter @ankari/api...
COPY tsconfig.base.json ./
COPY packages packages
COPY apps/api apps/api
RUN pnpm --filter @ankari/api... build

# Final image without build tools
FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production PORT=3001
WORKDIR /app
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=prod-deps /app/packages/contracts/node_modules ./packages/contracts/node_modules
COPY --from=build /app/packages/contracts/package.json ./packages/contracts/
COPY --from=build /app/packages/contracts/dist ./packages/contracts/dist
COPY --from=build /app/apps/api/package.json ./apps/api/
COPY --from=build /app/apps/api/dist ./apps/api/dist
# The node user (non-root) comes with the base image
USER node
EXPOSE 3001
HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3001)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
# Apply pending migrations (idempotent, needs only the database variables), then start the API.
# Render's free plan has no pre-deploy command, so the migration runs on every start.
CMD ["sh", "-c", "node apps/api/dist/cli/migrate.js && exec node apps/api/dist/main.js"]
