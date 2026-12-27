const express = require('express');
const client = require('prom-client');
const { calculateRemaining } = require('./stock');

client.collectDefaultMetrics();

const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Inventory API is running' });
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.send(await client.register.metrics());
});

app.post('/stock', (req, res) => {
  const { quantity, sold } = req.body || {};
  try {
    const remaining = calculateRemaining(quantity, sold);
    res.json({ quantity, sold, remaining });
  } catch (err) {
    if (err instanceof RangeError) {
      return res.status(400).json({ error: err.message });
    }
    throw err;
  }
});

// Malformed JSON bodies reach this handler with status 400.
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? 'internal server error' : err.message });
});

module.exports = app;
