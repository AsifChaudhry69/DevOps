const app = require('./app');

const PORT = 3000;

const server = app.listen(PORT, () => {
  console.log(`Inventory API listening on port ${PORT}`);
});

process.on('SIGTERM', () => server.close(() => process.exit(0)));
