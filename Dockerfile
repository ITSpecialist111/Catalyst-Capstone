FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY core/ ./core/
COPY operator/ ./operator/
COPY src/ ./src/
COPY public/ ./public/
USER node
EXPOSE 8080
CMD ["node","src/live-host.cjs"]
