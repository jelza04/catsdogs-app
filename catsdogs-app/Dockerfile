# ---- Cats vs Dogs app image ----
FROM node:22-alpine

# version shown on the page, e.g. --build-arg APP_VERSION=v2
ARG APP_VERSION=v1
ENV APP_VERSION=${APP_VERSION} \
    NODE_ENV=production \
    PORT=3000

WORKDIR /app

# install dependencies first (better layer caching)
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# copy the source
COPY src ./src

# run as the non-root "node" user that ships with the image
USER node

EXPOSE 3000
CMD ["node", "src/server.js"]
