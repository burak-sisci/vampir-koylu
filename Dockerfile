# Vampir Köylü: Fly.io (ya da herhangi bir Docker sunucusu) için
FROM node:22-alpine AS derle
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --from=derle /app/package.json ./
COPY --from=derle /app/node_modules ./node_modules
COPY --from=derle /app/dist ./dist
COPY --from=derle /app/sunucu ./sunucu
COPY --from=derle /app/ortak ./ortak
USER node
EXPOSE 3000
# npm değil node: kapanış sinyali doğrudan sunucuya gitsin, oyunculara haber verilsin
CMD ["node", "sunucu/index.js"]
