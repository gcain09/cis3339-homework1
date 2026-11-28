const path = require('path');
const fs = require('fs');

// Load configuration from the committed .env file in the project root.
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const apiRouter = require('./routes');
const { Student, Course, Enrollment } = require('./models');

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI;
const DIST_DIR = path.join(__dirname, '..', 'frontend', 'dist');
const INDEX_FILE = path.join(DIST_DIR, 'index.html');

const app = express();
app.use(cors());
app.use(express.json({ limit: '100kb' }));

// REST API
app.use('/api', apiRouter);
app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint not found' }));

// Production frontend (built by `npm run build`), with SPA fallback so Vue Router paths survive a refresh.
app.use(express.static(DIST_DIR));
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (!fs.existsSync(INDEX_FILE)) {
    return res
      .status(503)
      .type('text')
      .send('The frontend has not been built yet. Run "npm run build" first.');
  }
  res.sendFile(INDEX_FILE);
});

// Central error handler: maps database and parsing errors to appropriate HTTP status codes.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join('; ') });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid ID or value' });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'A record with the same unique value already exists' });
  }
  console.error('Unexpected error:', err);
  return res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not set. Check the .env file in the project root.');
  }

  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  console.log(`Connected to MongoDB at ${MONGODB_URI}`);

  // Automatically create collections and indexes on startup; works on an empty or new database.
  await Promise.all([Student.init(), Course.init(), Enrollment.init()]);
  console.log('Database collections and indexes are ready');

  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

async function shutdown(signal) {
  console.log(`\n${signal} received, closing connections...`);
  await mongoose.connection.close();
  process.exit(0);
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start().catch((error) => {
  console.error('Failed to start the server:', error.message);
  console.error('Make sure MongoDB Community Edition is running locally and MONGODB_URI in .env is correct.');
  process.exit(1);
});
