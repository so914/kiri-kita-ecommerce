# stage 1 : Construction et Préparation 
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

# création du dossier uploads et attribution des privilèges à l'utilisateur nonroot de Distroless (UID 65532)
RUN mkdir -p /app/uploads && chown -R 65532:65532 /app/uploads

# NETTOYAGE CRITIQUE : Suppression des devDependencies et purge du cache npm
RUN npm prune --production && npm cache clean --force


# stage 2 : exécution sécurisée en Production
FROM gcr.io/distroless/nodejs22-debian13:nonroot

WORKDIR /app

# copie uniquement de l'application épurée avec les bonnes permissions
COPY --from=builder --chown=65532:65532 /app /app

# utilisation de l'utilisateur non-root (sans shell, sans privilèges système)
USER nonroot:nonroot

# exposition du port du backend de l'application
EXPOSE 5000

# le point d'entrée natif de l'image Distroless NOdejs appelle déjà 'node', 
CMD ["server.js"]
