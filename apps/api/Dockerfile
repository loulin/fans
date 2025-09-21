# syntax=docker/dockerfile:1.7

# ---- base (common) ----
FROM node:20-alpine AS base
WORKDIR /app
ENV HUSKY=0 \
    NODE_ENV=production \
    PNPM_HOME=/root/.local/share/pnpm \
    PNPM_NODE_LINKER=isolated \
    PATH=/root/.local/share/pnpm:$PATH
RUN apk add --no-cache curl bash python3 make g++ && corepack enable && corepack prepare pnpm@8.9.0 --activate

# ---- deps (install workspace deps once) ----
FROM base AS deps
ENV NODE_ENV=development
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/*/package.json ./packages/*/
RUN pnpm install --no-frozen-lockfile

# ---- builder (compile Nest) ----
FROM deps AS builder
WORKDIR /app
COPY . .
RUN pnpm -C apps/api build

# ---- prod (runtime, minimal) ----
FROM base AS prod
WORKDIR /app
ENV NODE_ENV=production
# 拷贝依赖（包含生产和开发依赖；若需更小镜像，可在 CI 中改为 prune 生产依赖）
COPY --from=deps /app/node_modules /app/node_modules
COPY --from=deps /app/apps/api/node_modules /app/apps/api/node_modules
# 拷贝构建产物与必要资源
COPY --from=builder /app/apps/api/dist /app/apps/api/dist
COPY apps/api/package.json apps/api/nest-cli.json apps/api/tsconfig.json ./apps/api/
EXPOSE 3001
CMD ["node", "apps/api/dist/main.js"]

# ---- dev (watch/hot reload) ----
FROM deps AS dev
WORKDIR /app
ENV NODE_ENV=development \
    CHOKIDAR_USEPOLLING=true \
    WATCHPACK_POLLING=true
# 把源代码放进镜像，实际运行时会被 volume 覆盖，确保首次也能启动
COPY . .
RUN chmod +x ./apps/api/docker-entrypoint.sh
EXPOSE 3001
CMD ["./apps/api/docker-entrypoint.sh"]
