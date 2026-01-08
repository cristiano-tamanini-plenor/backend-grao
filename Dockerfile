# ========= 1) BUILDER =========
FROM node:22.3.0-alpine3.20 AS builder

RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copia arquivos de dependências
COPY package*.json ./

# Instala todas as dependências (incluindo dev para build)
RUN npm ci

# Copia código fonte
COPY . .

# Build da aplicação
ENV NODE_ENV=production
RUN npm run build

# ========= 2) RUNTIME =========
FROM node:22.3.0-alpine3.20 AS production

RUN apk add --no-cache dumb-init wget
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001

WORKDIR /app

# Copia apenas arquivos necessários do builder
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/package*.json ./
COPY --from=builder --chown=nodejs:nodejs /app/public ./public
# Copia seeds compilados
COPY --from=builder --chown=nodejs:nodejs /app/dist/seeds ./dist/seeds

# Copia entrypoint
COPY --chown=nodejs:nodejs ./entrypoint.sh ./entrypoint.sh
RUN chmod +x ./entrypoint.sh

# Cria diretórios de uploads se necessário
RUN mkdir -p /app/public/uploads/avatars && \
  mkdir -p /app/public/uploads/tracks && \
  chown -R nodejs:nodejs /app/public

USER nodejs

EXPOSE 6969

ENV NODE_ENV=production

ENTRYPOINT ["dumb-init", "--"]
CMD ["sh", "./entrypoint.sh"]