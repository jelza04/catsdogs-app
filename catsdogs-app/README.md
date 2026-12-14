# Cats vs Dogs app

A small Node.js (Express) voting app used for all the Kubernetes, CI/CD and monitoring questions (Q1.a, Q1.b, Q2.a, Q2.b).

**Docker Hub:** https://hub.docker.com/r/jiyajabi/catsdogs. Tags `v1` and `v2` are already pushed.

## Endpoints

| Path | Purpose |
|---|---|
| `GET /` | Voting page. Shows the version badge, the pod name, and the config/secret values (password masked). |
| `POST /vote` | Cast a vote: `animal=cats` or `animal=dogs` (form or JSON). |
| `GET /api/votes` | Current vote counts as JSON. |
| `POST /api/reset` | Reset the counts. Used by the cleanup CronJob. |
| `GET /api/info` | Version, pod name and config as JSON. |
| `GET /health` | Health check for the liveness and readiness probes. |
| `GET /metrics` | Prometheus metrics. |

The metrics include:

- `http_requests_total`
- `http_request_duration_seconds`
- `catsdogs_votes_total`
- `catsdogs_app_info`
- process CPU and memory

## Configuration (environment variables)

| Variable | Default | Comes from |
|---|---|---|
| `APP_VERSION` | `v1` | Set at build time with `--build-arg` |
| `APP_TITLE` | `Cats vs Dogs` | ConfigMap |
| `THEME_COLOR` | `#4f46e5` | ConfigMap |
| `APP_ENV` | `dev` | ConfigMap |
| `DB_HOST` | `not-configured` | ConfigMap |
| `DB_USER` | (empty) | Secret |
| `DB_PASSWORD` | (empty) | Secret. Never displayed; the page only shows whether it is set. |
| `PORT` | `3000` | |

## Run locally

```
npm install
npm test
npm start
```

Then open http://localhost:3000.

## Build and push the image

```
docker build -t jiyajabi/catsdogs:v1 --build-arg APP_VERSION=v1 .
docker build -t jiyajabi/catsdogs:v2 --build-arg APP_VERSION=v2 .
docker push jiyajabi/catsdogs:v1
docker push jiyajabi/catsdogs:v2
```

## CI/CD (Q2.a)

`.github/workflows/ci-cd.yml`: on every push to `main` it runs **Build → Test → Publish to Docker Hub → Deploy to Kubernetes**. The Deploy job runs on a self-hosted runner on the laptop. The image tag is `build-<run number>`, and the page badge shows it. See [../q2a/Q2a-GUIDE.md](../q2a/Q2a-GUIDE.md).
