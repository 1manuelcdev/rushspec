FROM node:22-bookworm-slim AS dependencies

WORKDIR /app
RUN corepack enable pnpm
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM dependencies AS development

COPY . .

CMD ["pnpm", "run", "dev", "--host", "0.0.0.0", "--strictPort"]

FROM development AS build

RUN pnpm run build

FROM nginx:stable-alpine AS production

ENV API_PROXY_TARGET=http://backend:8000 \
    NGINX_ENVSUBST_FILTER=^API_PROXY_TARGET$

COPY docker/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
