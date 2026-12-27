require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const applicationRoutes = require('./routes/applicationRoutes');

const app = express();

// CORS: only origins listed in CORS_ORIGIN (comma-separated) may call this API
// from a browser. Defaults to the local Vite dev server, so an unset variable
// never means "allow every origin".
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // No Origin header: same-origin, curl, or server-to-server call.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
  })
);
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Catches errors thrown synchronously in route handlers that weren't
// already caught locally, so the server returns a clean 500 instead
// of crashing or hanging.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

const PORT = process.env.PORT || 4000;

// Only bind a port when this file is the entry point. On a serverless host
// (Vercel) the app is imported by api/index.js and the platform calls it.
if (require.main === module) {
  app.listen(PORT, () => console.log(`Job tracker API listening on port ${PORT}`));
}

module.exports = app;
