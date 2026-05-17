# Build stage
FROM node:22-alpine AS base

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY . .

EXPOSE 3004

CMD ["node", "index.js"]