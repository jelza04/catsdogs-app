const { createApp, config } = require('./app');

const port = Number(process.env.PORT) || 3000;
const server = createApp().listen(port, () => {
  console.log(`Cats vs Dogs ${config.version} listening on port ${port}`);
});

// graceful shutdown so rolling updates don't drop requests
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down');
  server.close(() => process.exit(0));
});
