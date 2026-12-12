FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && mkdir /data && chown node:node /data
COPY server.ts ./
USER node
EXPOSE 8787
CMD ["node", "--experimental-strip-types", "server.ts", "--hackathon"]
