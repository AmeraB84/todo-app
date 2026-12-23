
# Étape 1 : installation des dépendances de production uniquement
FROM docker.io/library/node:22-alpine AS deps

WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev 2>/dev/null || npm install --omit=dev

# Étape 2 : image finale minimale et non-root
FROM docker.io/library/node:22-alpine AS runtime

WORKDIR /app

# Copie directe avec propriété node:node (évite un chown récursif coûteux)
COPY --chown=node:node --from=deps /app/node_modules ./node_modules
COPY --chown=node:node server.js ./

RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

USER node

ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

CMD ["node", "server.js"]