FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY turbo.json ./

COPY apps ./apps
COPY packages ./packages

RUN npm ci

ARG SERVICE

WORKDIR /app/apps/${SERVICE}

RUN npm run build

FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY --from=builder /app/apps/${SERVICE}/dist ./dist

COPY --from=builder /app/apps/${SERVICE}/package.json ./package.json

EXPOSE 3000

CMD ["node", "dist/server.js"]