FROM node:24-alpine
WORKDIR /app
COPY docker/api/package.json docker/api/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
EXPOSE 3000
CMD ["node", "node_modules/json-server/lib/cli/bin.js", "data/db.json", "--host", "0.0.0.0", "--port", "3000"]
