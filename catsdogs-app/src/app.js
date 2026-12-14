const express = require('express');
const os = require('os');
const client = require('prom-client');

// ---- Configuration (from ConfigMap / Secret env vars, with defaults) ----
const config = {
  version: process.env.APP_VERSION || 'v1',
  title: process.env.APP_TITLE || 'Cats vs Dogs',
  themeColor: process.env.THEME_COLOR || '#4f46e5',
  environment: process.env.APP_ENV || 'dev',
  dbHost: process.env.DB_HOST || 'not-configured',
  dbUser: process.env.DB_USER || '',           // from Secret
  dbPasswordSet: Boolean(process.env.DB_PASSWORD), // never print the password itself
};

// ---- Prometheus metrics ----
const register = new client.Registry();
client.collectDefaultMetrics({ register }); // process CPU, memory, event loop, GC...

const httpRequests = new client.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status'],
  registers: [register],
});
const httpDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.005, 0.01, 0.05, 0.1, 0.5, 1, 2],
  registers: [register],
});
const votesTotal = new client.Counter({
  name: 'catsdogs_votes_total',
  help: 'Votes cast, by animal',
  labelNames: ['animal'],
  registers: [register],
});
const appInfo = new client.Gauge({
  name: 'catsdogs_app_info',
  help: 'App version info',
  labelNames: ['version'],
  registers: [register],
});
appInfo.set({ version: config.version }, 1);

// ---- In-memory vote store (per pod) ----
const votes = { cats: 0, dogs: 0 };

function createApp() {
  const app = express();
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());

  // record metrics for every request
  app.use((req, res, next) => {
    const end = httpDuration.startTimer();
    res.on('finish', () => {
      const route = req.route ? req.route.path : req.path;
      const labels = { method: req.method, route, status: res.statusCode };
      httpRequests.inc(labels);
      end(labels);
    });
    next();
  });

  app.get('/', (req, res) => {
    res.send(renderPage());
  });

  app.post('/vote', (req, res) => {
    const animal = req.body.animal;
    if (animal !== 'cats' && animal !== 'dogs') {
      return res.status(400).json({ error: 'animal must be "cats" or "dogs"' });
    }
    votes[animal] += 1;
    votesTotal.inc({ animal });
    if (req.is('application/json')) return res.json(votes);
    res.redirect('/');
  });

  app.get('/api/votes', (req, res) => res.json(votes));

  // used by the cleanup CronJob
  app.post('/api/reset', (req, res) => {
    votes.cats = 0;
    votes.dogs = 0;
    res.json({ reset: true, votes });
  });

  app.get('/api/info', (req, res) => {
    res.json({
      version: config.version,
      title: config.title,
      environment: config.environment,
      pod: os.hostname(),
      dbHost: config.dbHost,
      dbUser: config.dbUser || null,
      dbPasswordSet: config.dbPasswordSet,
    });
  });

  // liveness / readiness probe
  app.get('/health', (req, res) => res.json({ status: 'ok', version: config.version }));

  // Prometheus scrape endpoint
  app.get('/metrics', async (req, res) => {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  });

  return app;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderPage() {
  const total = votes.cats + votes.dogs;
  const pct = (n) => (total ? Math.round((n / total) * 100) : 0);
  const c = escapeHtml(config.themeColor);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(config.title)}</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 0; background: #f4f4f7; color: #1f2937; }
  header { background: ${c}; color: #fff; padding: 20px 32px; display: flex; justify-content: space-between; align-items: center; }
  header h1 { margin: 0; font-size: 28px; }
  .badge { background: rgba(255,255,255,.2); padding: 6px 14px; border-radius: 999px; font-weight: 600; }
  main { max-width: 720px; margin: 32px auto; padding: 0 16px; }
  .vote { display: flex; gap: 16px; }
  .vote form { flex: 1; }
  .vote button { width: 100%; font-size: 56px; padding: 24px; border: 2px solid #ddd; border-radius: 16px; background: #fff; cursor: pointer; }
  .vote button:hover { border-color: ${c}; }
  .vote span { display: block; font-size: 18px; margin-top: 8px; }
  .results { margin-top: 24px; background: #fff; border-radius: 16px; padding: 20px; }
  .bar { height: 14px; background: #e5e7eb; border-radius: 8px; overflow: hidden; margin: 6px 0 14px; }
  .bar div { height: 100%; background: ${c}; }
  .info { margin-top: 24px; font-size: 14px; color: #4b5563; background: #fff; border-radius: 16px; padding: 16px 20px; }
  .info td { padding: 3px 12px 3px 0; }
</style>
</head>
<body>
<header>
  <h1>${escapeHtml(config.title)}</h1>
  <span class="badge">Version ${escapeHtml(config.version)}</span>
</header>
<main>
  <p style="font-size:18px">🚀 Deployed automatically by GitHub Actions</p>

  <div class="vote">
    <form method="post" action="/vote"><input type="hidden" name="animal" value="cats"><button>🐱<span>Cats</span></button></form>
    <form method="post" action="/vote"><input type="hidden" name="animal" value="dogs"><button>🐶<span>Dogs</span></button></form>
  </div>
  <div class="results">
    <strong>Cats: ${votes.cats} (${pct(votes.cats)}%)</strong>
    <div class="bar"><div style="width:${pct(votes.cats)}%"></div></div>
    <strong>Dogs: ${votes.dogs} (${pct(votes.dogs)}%)</strong>
    <div class="bar"><div style="width:${pct(votes.dogs)}%"></div></div>
    <small>Total votes on this pod: ${total}</small>
  </div>
  <table class="info">
    <tr><td><b>Served by pod</b></td><td>${escapeHtml(os.hostname())}</td></tr>
    <tr><td><b>Environment</b></td><td>${escapeHtml(config.environment)}</td></tr>
    <tr><td><b>DB host</b></td><td>${escapeHtml(config.dbHost)}</td></tr>
    <tr><td><b>DB user</b></td><td>${escapeHtml(config.dbUser || 'not-configured')}</td></tr>
    <tr><td><b>DB password</b></td><td>${config.dbPasswordSet ? '******** (loaded from Secret)' : 'not-configured'}</td></tr>
  </table>
</main>
</body>
</html>`;
}

module.exports = { createApp, votes, config };
