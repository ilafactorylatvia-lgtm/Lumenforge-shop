# LumenForge standalone shop — one container: Node server + React client
# build + the Python generation pipelines.
#
# Build:  docker build -t lumenforge-shop .
# Run:    docker run -p 3000:3000 -v lumenforge-data:/data --env-file .env lumenforge-shop

# ---- Stage 1: build the client -------------------------------------------
FROM node:24-trixie-slim AS client-build
WORKDIR /app/client
COPY client/package.json client/package-lock.json* ./
RUN npm install --no-audit --no-fund
COPY client/ ./
RUN npm run build

# ---- Stage 2: runtime ------------------------------------------------------
# (trixie, so apt's python3 is 3.13 — the generation pipelines' wheels
# are pinned to the versions tested on Python 3.12/3.13.)
FROM node:24-trixie-slim
ENV NODE_ENV=production \
    PORT=3000 \
    DATA_DIR=/data

# Python + the system libraries the pipelines need (cairosvg → cairo,
# opencv → glib) + curl (the Ideogram pipeline downloads its result
# with it).
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
       python3 python3-pip python3-venv \
       libcairo2 libffi8 libglib2.0-0 \
       curl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Python pipeline dependencies in their own virtualenv.
COPY pipelines/requirements.txt ./pipelines/requirements.txt
RUN python3 -m venv /opt/venv \
  && /opt/venv/bin/pip install --no-cache-dir -r pipelines/requirements.txt
ENV PATH="/opt/venv/bin:$PATH" \
    PYTHON_BIN=/opt/venv/bin/python

# Server dependencies.
COPY server/package.json server/package-lock.json* ./server/
RUN cd server && npm install --omit=dev --no-audit --no-fund

# The app itself.
COPY server/ ./server/
COPY pipelines/ ./pipelines/
COPY --from=client-build /app/client/dist ./client/dist

# All durable state (database, artwork, job folders) lives here — mount
# a persistent disk/volume at /data or it is lost on every redeploy.
VOLUME ["/data"]
EXPOSE 3000
CMD ["node", "server/src/index.js"]
