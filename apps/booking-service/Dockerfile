FROM node:22 AS builder

WORKDIR /app

COPY package*.json ./
COPY turbo.json ./

COPY packages ./packages
COPY apps ./apps

RUN npm ci

WORKDIR /app/packages/shared
RUN npm run build

WORKDIR /app/apps/booking-service
RUN npm run build

RUN npm run build

FROM node:22

WORKDIR /app

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/booking-service/package*.json ./apps/booking-service/

RUN npm install

COPY --from=builder /app/apps/booking-service/dist ./dist
COPY --from=builder /app/apps/booking-service/prisma ./prisma
COPY --from=builder /app/apps/booking-service/src/generated ./dist/generated

EXPOSE 5000

CMD ["node", "dist/server.js"]