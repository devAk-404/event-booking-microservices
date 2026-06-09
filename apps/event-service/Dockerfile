FROM node:22 AS builder

WORKDIR /app

COPY package*.json ./
COPY turbo.json ./

COPY packages ./packages
COPY apps ./apps

RUN npm ci

# Build shared package first
WORKDIR /app/packages/shared
RUN npm run build

# Build event service
WORKDIR /app/apps/event-service
RUN npm run build

FROM node:22

WORKDIR /app

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/event-service/package*.json ./apps/event-service/

RUN npm install

COPY --from=builder /app/apps/event-service/dist ./dist
COPY --from=builder /app/apps/event-service/prisma ./prisma

# If Prisma generates client into src/generated
COPY --from=builder /app/apps/event-service/src/generated ./dist/generated

EXPOSE 4000

CMD ["node", "dist/server.js"]