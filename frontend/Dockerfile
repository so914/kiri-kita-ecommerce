# stage 1 : Build de l'application React/Vite

FROM node:22-alpine3.24 AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci && npm cache clean --force
COPY . .
ARG VITE_API_BASE_URL=http://localhost:5001
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
RUN npm run build

# stage 2 : Runtime Distroless ultra-sécurisé (SANS NODE.JS)

FROM nginxinc/nginx-unprivileged:1-alpine3.24-perl
# CORRECTION DES CVE : Passage temporaire en root pour mettre à jour les packages système
USER root

# Mise à jour de sécurité de l'OS Alpine (corrige busybox, libcrypto3, etc.)
RUN apk update && apk upgrade --no-cache

USER 101:101

# copie de la config Nginx personnalisée pour React Router
# (L'utilisateur 101:101 correspond à l'utilisateur non-root par défaut de l'image)
COPY --chown=101:101 nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder --chown=101:101 /app/dist /usr/share/nginx/html

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
