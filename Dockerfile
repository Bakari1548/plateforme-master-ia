# Image tout-en-un pour Render : l'API sert aussi l'interface (une seule origine).
# Contexte de construction : la racine du dépôt. Pour le développement local à deux
# conteneurs, voir docker-compose.yml (apps/api/Dockerfile et apps/web/Dockerfile).
FROM node:22-slim AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH
RUN corepack enable
WORKDIR /app

FROM base AS build
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile --filter @mia/api... --filter @mia/web...
COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY apps/api apps/api
COPY apps/web apps/web
RUN pnpm --filter @mia/shared build \
 && pnpm --filter @mia/api build \
 && pnpm --filter @mia/web build
# Ne garder que les dépendances d'exécution de l'API.
RUN rm -rf node_modules packages/shared/node_modules apps/*/node_modules \
 && pnpm install --frozen-lockfile --prod --filter @mia/api...

FROM node:22-slim AS runtime
ENV NODE_ENV=production \
    WEB_DIST_DIR=/app/apps/web/dist
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/shared/package.json ./packages/shared/package.json
COPY --from=build /app/packages/shared/dist ./packages/shared/dist
COPY --from=build /app/packages/shared/node_modules ./packages/shared/node_modules
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/drizzle ./apps/api/drizzle
COPY --from=build /app/apps/web/dist ./apps/web/dist
WORKDIR /app/apps/api
USER node
EXPOSE 3000
# Migrations en attente, données initiales (sans effet si déjà là : formation, blocs,
# administrateur ADMIN_*), puis démarrage. Render fournit PORT.
CMD ["sh", "-c", "node dist/infrastructure/database/migrate.js && node dist/infrastructure/database/seed.js && node dist/server.js"]
