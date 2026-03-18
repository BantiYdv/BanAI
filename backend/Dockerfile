FROM node:20-alpine

# Use non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Set permissions for the non-root user
RUN chown -R appuser:appgroup /app

USER appuser

EXPOSE 5000

CMD ["node", "index.js"]
