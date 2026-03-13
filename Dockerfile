# Use Node.js 20 slim as the base image
FROM node:20-slim

# Set the working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install system dependencies
RUN apt-get update && apt-get install -y ca-certificates curl && rm -rf /var/lib/apt/lists/*

# Install dependencies
RUN npm config set registry https://registry.npmmirror.com && \
    npm install && \
    npm install -g @openai/codex

# Copy the rest of the application code
COPY . .

# Create Codex configuration directory and copy config.toml
RUN mkdir -p /root/.codex && cp config.toml /root/.codex/config.toml

# Expose the port the app runs on
EXPOSE 3000

# Set default environment variables
ENV PROXY_PORT=3000
ENV OPENAI_API_KEY=""
ENV OPENAI_BASE_URL="https://api.openai.com/v1"
ENV CODEX_API_KEY=""

# Start the application, ensuring config.toml is updated with the runtime environment variable
CMD sh -c "sed -i 's|base_url = .*|base_url = \"'\"${OPENAI_BASE_URL}\"'\"|g' /root/.codex/config.toml && node codex-gateway.js"


