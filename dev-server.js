require('dotenv').config();
const express = require('express');
const handler = require('./api/customers');

const app = express();

app.get('/api/customers', async (req, res) => {
  try {
    await handler(req, res);
  } catch (err) {
    console.error('Local handler error:', err);
    res.status(500).json({ error: err.message || 'handler error' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Dev server running on http://localhost:${port}`));
