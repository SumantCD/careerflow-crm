FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package descriptors
COPY package*.json ./

# Copy all application files
COPY . .

# Cloud Run default port
ENV PORT=8080
ENV NODE_ENV=production

EXPOSE 8080

# Start production server listening on 0.0.0.0:${PORT}
CMD ["node", "server.js"]
