FROM node:22-alpine AS base
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:22-alpine AS test
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run lint && npm test && npm run test:node

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=base /app/node_modules ./node_modules
COPY package*.json ./
COPY src ./src
COPY public ./public
COPY docs ./docs
COPY scripts ./scripts
EXPOSE 3000
CMD ["node", "src/server.js"]
