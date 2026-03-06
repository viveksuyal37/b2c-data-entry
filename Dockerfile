FROM node:20-alpine

WORKDIR /app

# Install netcat for database connectivity checks
RUN apk add --no-cache libc6-compat netcat-openbsd

# Copy package files
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci --force

# Copy all source files
COPY . .

# Set environment variables
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3001

# Build Next.js application
RUN npm run build

EXPOSE 3001

CMD ["npm", "start"]
