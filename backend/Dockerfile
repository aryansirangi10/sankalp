FROM node:18-alpine

# Install OpenSSL 1.1 – required by Prisma engine on Alpine
RUN apk add --no-cache openssl openssl-dev libc6-compat

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npx prisma generate

EXPOSE 4001

CMD ["npm", "run", "dev"]
