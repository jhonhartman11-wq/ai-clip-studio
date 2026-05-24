# ============================================================
# Stage 1: Build frontend (React/Vite)
# ============================================================
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies first (better layer caching)
COPY package*.json ./
RUN npm ci --frozen-lockfile

# Copy all source files
COPY . .

# Build the Vite frontend (outputs to /app/dist)
RUN npm run build

# ============================================================
# Stage 2: Production runtime (Express server only)
# ============================================================
FROM node:22-alpine AS runner

WORKDIR /app

# Only install production dependencies
COPY package*.json ./
RUN npm ci --frozen-lockfile --omit=dev

# Copy the built frontend from Stage 1
COPY --from=builder /app/dist ./dist

# Copy server source and any needed config files
COPY server.ts .
COPY tsconfig.json .
COPY firebase-applet-config.json .

# Install tsx for running TypeScript server directly
RUN npm install -g tsx

# Cloud Run uses PORT env variable (default 8080)
ENV PORT=8080
ENV NODE_ENV=production

EXPOSE 8080

CMD ["tsx", "server.ts"]
