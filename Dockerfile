FROM node:22-alpine AS base
WORKDIR /app

# Устанавливаем зависимости
COPY package*.json ./
RUN npm ci

# --- Этап разработки (Hot Reload) ---
FROM base AS dev
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# --- Этап сборки и продакшена ---
FROM base AS builder
COPY . .
RUN npm run build

FROM node:22-alpine AS prod
WORKDIR /app
COPY --from=builder /app/.output ./.output
EXPOSE 3000
ENV HOST=0.0.0.0
ENV PORT=3000
CMD ["node", ".output/server/index.mjs"]
