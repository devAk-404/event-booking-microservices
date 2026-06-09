FROM node:22 AS builder

WORKDIR /app

COPY package*.json ./
COPY turbo.json ./

COPY packages ./packages
COPY apps ./apps

RUN npm ci

# Build shared workspace first
WORKDIR /app/packages/shared
RUN npm run build

# Build auth service
WORKDIR /app/apps/auth-service
RUN npm run build

FROM node:22

WORKDIR /app

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/auth-service/package*.json ./apps/auth-service/

RUN npm install

COPY --from=builder /app/apps/auth-service/dist ./dist
COPY --from=builder /app/apps/auth-service/prisma ./prisma
COPY --from=builder /app/apps/auth-service/src/generated ./dist/generated

EXPOSE 3001

CMD ["node", "dist/server.js"]