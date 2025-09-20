# syntax=docker/dockerfile:1.7

# ---- base (common) ----
FROM node:20-alpine AS base
WORKDIR /app
ENV HUSKY=0 \
    NODE_ENV=production \
    PNPM_HOME=/root/.local/share/pnpm \
    PATH=/root/.local/share/pnpm:$PATH
RUN apk add --no-cache curl bash && corepack enable && corepack prepare pnpm@8.9.0 --activate

# ---- deps (workspace deps) ----
FROM base AS deps
ENV NODE_ENV=development
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json ./apps/web/
COPY packages/ ./packages/
RUN pnpm install --no-frozen-lockfile

# ---- builder (next build) ----
FROM deps AS builder
WORKDIR /app
COPY . .
RUN pnpm -C apps/web build

# ---- prod (runtime) ----
FROM base AS prod
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules /app/node_modules
COPY --from=deps /app/apps/web/node_modules /app/apps/web/node_modules
COPY --from=builder /app/apps/web/.next /app/apps/web/.next
COPY apps/web/next.config.js apps/web/package.json apps/web/tsconfig.json /app/apps/web/
COPY apps/web/public /app/apps/web/public
EXPOSE 3000
CMD ["sh", "-c", "cd apps/web && pnpm start"]

# ---- dev (hot reload) ----
FROM deps AS dev
WORKDIR /app
ENV NODE_ENV=development \
    CHOKIDAR_USEPOLLING=true \
    WATCHPACK_POLLING=true
COPY . .
EXPOSE 3000
CMD ["sh", "-c", "pnpm -C apps/web dev"]

