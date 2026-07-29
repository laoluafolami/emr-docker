# Use Node.js 18 Alpine (lightweight Linux)
FROM node:18-alpine

# Set working directory inside container
WORKDIR /app

# Copy package files first (for better Docker caching)
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci --only=production

# Install Prisma CLI globally and generate client
RUN npm install -g prisma
RUN npx prisma generate

# Copy application source code
COPY . .

# Build the TypeScript application
RUN npm run build

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs
RUN adduser -S backend -u 1001

# Change ownership of app directory to non-root user
RUN chown -R backend:nodejs /app
USER backend

# Expose port that the app runs on
EXPOSE 3001

# Command to run the application
CMD ["npm", "start"]