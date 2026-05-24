FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY src/ ./src/
COPY scripts/ ./scripts/

RUN mkdir -p storage

EXPOSE 3001

CMD ["node", "src/index.js"]
