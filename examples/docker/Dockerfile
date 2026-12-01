# Production image for an app that uses pdfelix.
# Build from the repository root:  docker build -f examples/docker/Dockerfile -t pdfelix-demo .
# Run:                             docker run --init -p 3000:3000 --shm-size=512m pdfelix-demo
FROM node:22-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates fonts-liberation fonts-noto-core fonts-noto-color-emoji fonts-kacst \
      libasound2 libatk-bridge2.0-0 libatk1.0-0 libcups2 libdbus-1-3 libdrm2 libgbm1 libgtk-3-0 \
      libnss3 libx11-xcb1 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libxss1 libxshmfence1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ENV PUPPETEER_CACHE_DIR=/app/.cache/puppeteer NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY bin ./bin
COPY examples/09-http-server.js ./server.js

RUN groupadd -r app && useradd -r -g app app && chown -R app:app /app
USER app
EXPOSE 3000
CMD ["node", "server.js"]
