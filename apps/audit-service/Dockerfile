FROM node:22 AS builder

WORKDIR /app

COPY package*.json ./
COPY turbo.json ./

COPY packages ./packages
COPY apps ./apps

RUN npm ci

WORKDIR /app/packages/shared
RUN npm run build

WORKDIR /app/apps/audit-service
RUN npm run build

RUN npm run build

FROM node:22

WORKDIR /app

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/audit-service ./apps/audit-service

RUN npm install

WORKDIR /app/apps/audit-service

CMD ["node", "dist/server.js"]