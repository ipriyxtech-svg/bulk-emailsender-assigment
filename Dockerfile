# Multi-stage Dockerfile for Bulk Email Sender Application
# Stage 1: Build Backend & Frontend
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package files & install dependencies
COPY package*.json ./
RUN npm ci

# Copy backend source & build TypeScript
COPY tsconfig.json ./
COPY src/ ./src/
RUN npm run build

# Build SvelteKit Frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# Stage 2: Production Runtime
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy backend built files & dependencies
COPY --from=builder /app/package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/data ./data
COPY --from=builder /app/uploads ./uploads
COPY --from=builder /app/logs ./logs

# Copy frontend static build files
COPY --from=builder /app/frontend/build ./public

EXPOSE 3000

CMD ["node", "dist/app.js"]
