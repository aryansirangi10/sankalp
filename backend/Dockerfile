FROM node:18-alpine

# OpenSSL is required by the Prisma engine on Alpine
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Generate the Prisma client and compile TypeScript once at build time
# (instead of transpiling on every start with ts-node-dev).
RUN npx prisma generate && npm run build

ENV NODE_ENV=production
EXPOSE 4001

# Sync the schema to the database, then start the compiled server.
CMD ["sh", "-c", "npx prisma db push --skip-generate && node dist/server.js"]
