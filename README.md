# DevOps Assignment: Kubernetes, CI/CD, Monitoring and Docker

A hands-on DevOps assignment. I used a small Node.js voting app (Cats vs Dogs) to practise each concept end to end on a local Kubernetes cluster (Docker Desktop).

## What was practised

| Part | Topic | What was done |
|---|---|---|
| 1 | Kubernetes basics | Deployment with 2 replicas, NodePort Service, CPU and memory requests and limits, scaling to 4 replicas, rolling update from v1 to v2, readiness and liveness probes |
| 2 | Kubernetes workloads and config | One-time Job, scheduled CronJob, ConfigMap and Secret injected into pods, Helm chart installed and then upgraded after a value change |
| 3 | CI/CD with GitHub Actions | Pipeline on every push: Build → Test → Publish to Docker Hub → Deploy to Kubernetes (self-hosted runner), then verify the rollout |
| 4 | Monitoring and alerting | Prometheus scraping the app's `/metrics`, alert rules, Alertmanager e-mail notifications, Grafana dashboard, simulated CPU load and an outage |
| 5 | Git, Docker and Compose | Separate Node.js + MongoDB notes app: feature branch merged through a pull request, GitHub Actions CI, Dockerfile, image pushed to Docker Hub, docker-compose with a network and a persistent volume |

## Repository layout

```
.
├── .github/workflows/ci-cd.yml   CI/CD pipeline (builds catsdogs-app/)
├── catsdogs-app/                 Cats vs Dogs voting app (Express, Prometheus metrics, tests, Dockerfile)
├── q1a/                          Deployment and Service manifests
├── q1b/                          Job, CronJob, ConfigMap, Secret, Deployment using config, Helm chart
├── q2b/                          ServiceMonitor, alert rules, Alertmanager config, Grafana dashboard, load generator
└── q3/notes-app/                 Notes app with MongoDB (also its own repo: github.com/jelza04/notes-app)
```

## Tools used

Docker Desktop (Kubernetes), kubectl, Helm, GitHub Actions, Docker Hub, kube-prometheus-stack (Prometheus, Alertmanager, Grafana), Mailpit (test SMTP server), docker compose, MongoDB.

## Images

- `jiyajabi/catsdogs`: tags `v1`, `v2`, and `build-<run number>` from the pipeline
- `jiyajabi/notes-app`: tags `1.0.0` and `latest`

## Running it

Requires Docker Desktop with Kubernetes enabled.

```
# Kubernetes basics
kubectl apply -f q1a/

# Workloads and config
kubectl apply -f q1b/configmap.yaml -f q1b/secret.yaml -f q1b/job.yaml -f q1b/cronjob.yaml
helm install catsdogs q1b/catsdogs-chart -n catsdogs-helm --create-namespace

# Notes app with MongoDB
cd q3/notes-app
docker compose up -d
```

The voting app is served on NodePort 30090 (http://localhost:30090), and the notes app on http://localhost:3000.

## What I learned

- Requests and limits decide scheduling and the QoS class. A pod can't use more CPU than its limit; it gets throttled instead.
- Rolling updates with `maxUnavailable: 0` keep the app available while pods are replaced.
- A CI token needs the right scope. A read-only Docker Hub token logs in fine but can't push.
- An alert only fires after its condition lasts longer than its `for` duration, so very short outages don't trigger notifications.
- `depends_on` with `condition: service_healthy` depends on a realistic health-check timeout. A slow first start of MongoDB kept the app waiting until the timeout was increased.
- A named volume keeps MongoDB data across `docker compose down` and `up`.
