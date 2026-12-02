# ---- Stage 1: Builder ----
FROM node:22-alpine AS builder

WORKDIR /app

# Copy lockfiles first so Docker caches `npm ci` when only src/ changes
COPY package*.json ./
RUN npm ci

# Copy Prisma files, TypeScript config, and source code
COPY prisma ./prisma
COPY prisma7.config.ts tsconfig.json ./
COPY src ./src

# Dummy URL satisfies prisma7.config.ts check while generating Prisma Client
ENV DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy"
RUN npx prisma generate --config prisma7.config.ts

# Compile TypeScript (src/ -> dist/)
RUN npm run build


# ---- Stage 2: Production Runner ----
FROM node:22-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

# Install production dependencies + Prisma CLI (needed for `migrate deploy`)
COPY package*.json ./
RUN npm ci --omit=dev && npm install prisma --no-save

# Copy generated Prisma Client, compiled JS, and migrations from builder
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma7.config.ts ./prisma7.config.ts

# Run as non-root user for security
USER node

EXPOSE 5000

CMD ["sh", "-c", "npx prisma migrate deploy --config prisma7.config.ts && npm start"]
