# DevOps ETE (MCA523-5): how to do the whole paper

Question paper: [ETE_MCA523-5_DevOps_C2.pdf](ETE_MCA523-5_DevOps_C2.pdf)

Do the questions **in this order**. Each one builds on the one before it.

| # | Question | Guide | Marks |
|---|---|---|---|
| 1 | Q1.a: Deployment, Service, resources, scaling, rolling update | [q1a/Q1a-GUIDE.md](q1a/Q1a-GUIDE.md) | 5 |
| 2 | Q1.b: Job, CronJob, ConfigMap, Secret, Helm | [q1b/Q1b-GUIDE.md](q1b/Q1b-GUIDE.md) | 5 |
| 3 | Q2.a: CI/CD with GitHub Actions → Docker Hub → Kubernetes | [q2a/Q2a-GUIDE.md](q2a/Q2a-GUIDE.md) | 10 |
| 4 | Q2.b: Prometheus, Alertmanager, Grafana | [q2b/Q2b-GUIDE.md](q2b/Q2b-GUIDE.md) | 10 |
| 5 | Q3: Node.js + Git + PR + GitHub Actions + Docker Hub + Compose with MongoDB | [q3/Q3-GUIDE.md](q3/Q3-GUIDE.md) | 20 |

## Folder layout

```
ete/
├── .github/workflows/ci-cd.yml   Q2.a pipeline (builds catsdogs-app/)
├── catsdogs-app/        the Cats vs Dogs app (Q1, Q2)
├── q1a/                 deployment.yaml, service.yaml
├── q1b/                 job, cronjob, configmap, secret, deployment-with-config, Helm chart
├── q2a/                 guide only (the pipeline file lives in catsdogs-app)
├── q2b/                 ServiceMonitor, alert rules, Alertmanager config, Grafana dashboard, load generator
├── q3/notes-app/        a separate small Node.js + MongoDB app. Becomes its own GitHub repo
└── screenshots/         YOU put all screenshots here (see below)
```

## Your accounts (used in the commands)

- **GitHub:** `jelza04`
- **Docker Hub:** `jiyajabi`

If either is different, replace it everywhere you see it.

## Screenshots: naming rules (important)

The final submission document will be generated from this folder, so the names must follow this pattern:

```
screenshots/
├── q1a/  01-deployment-yaml.png, 02-service-yaml.png, ...
├── q1b/
├── q2a/
├── q2b/
└── q3/
```

- Each guide tells you **exactly** what to capture and what to name it (look for 📸).
- Use **PNG**. On Windows press **Win + Shift + S**, select the area, then paste into Paint and save. Or use the Snipping Tool's save button.
- Make the terminal text readable: maximise the window and use a big enough font. Include the **command you typed** in the shot, not only its output.
- If one output is too long for one shot, save it as `05a-...png`, `05b-...png`.
- Any extra screenshot you take that isn't in the list is fine. Give it a name that says what it shows.

## Before every session

1. Start **Docker Desktop** and wait until it says *Engine running* and *Kubernetes running*.
2. Open the `ete` folder in VS Code. Open a terminal with **Ctrl + `**.
3. Check the cluster:
   ```
   kubectl config current-context     # must print docker-desktop
   kubectl get nodes                  # all Ready
   ```
