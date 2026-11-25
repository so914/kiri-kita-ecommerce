# ==========================================
# STAGE 1 : Construction et préparation
# ==========================================
FROM node:22-alpine3.24 AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

# Création du dossier uploads et attribution des permissions
# à l'utilisateur non-root Distroless (UID 65532)
RUN mkdir -p /app/uploads && chown -R 65532:65532 /app/uploads

# Suppression des devDependencies et nettoyage du cache npm
RUN npm prune --production && npm cache clean --force


# ==========================================
# STAGE 2 : Image Distroless de référence
# ==========================================
FROM gcr.io/distroless/nodejs22-debian13:debug-nonroot AS distroless-base


# ==========================================
# STAGE 3 : Mise à jour des packages système
# Correction des CVE de libssl3t64 et libc6
# ==========================================
FROM debian:trixie-slim AS maj

RUN apt-get update && apt-get install -y --no-install-recommends \
        binutils \
        ca-certificates \
        curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /patch

# Téléchargement des versions corrigées des packages
RUN apt-get update && apt-get download \
        libssl3t64=3.5.7-1~deb13u3 \
        libc6=2.41-12+deb13u5 \
    && mkdir -p /target \
    && for deb in *.deb; do dpkg-deb -x "$deb" /target; done \
    && rm -rf /var/lib/apt/lists/*

# Récupération de l'état initial des packages Distroless
COPY --from=distroless-base /var/lib/dpkg/status.d /target/status.d

# Extraction des packages et mise à jour de leurs métadonnées
RUN for deb in *.deb; do \
        dpkg-deb -x "$deb" /target; \
        \
        pkg=$(dpkg-deb -f "$deb" Package); \
        \
        dpkg-deb -f "$deb" > "/target/status.d/$pkg"; \
    done


# ==========================================
# STAGE 4 : Image finale de production
# ==========================================
FROM gcr.io/distroless/nodejs22-debian13:debug-nonroot AS runner

WORKDIR /app


# Copie des bibliothèques système mises à jour
COPY --from=maj /target/usr/lib/x86_64-linux-gnu/. /lib/x86_64-linux-gnu/

# Mise à jour de la base des packages Distroless
COPY --from=maj /target/status.d /var/lib/dpkg/status.d

# Copie de l'application avec les permissions non-root
COPY --from=builder --chown=65532:65532 /app /app

# Utilisateur non-root
USER nonroot:nonroot

# Port du backend
EXPOSE 5000

# Point d'entrée natif Node.js Distroless
CMD ["server.js"]