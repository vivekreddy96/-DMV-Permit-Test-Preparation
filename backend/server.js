const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const pool = require('./config/db');

const authRoutes = require('./routes/auth');
const categoryRoutes = require('./routes/categories');
const testRoutes = require('./routes/tests');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', message: 'DMV Permit Test API running', database: 'connected' });
  } catch (err) {
    res.status(503).json({
      status: 'error',
      message: 'API running but database not connected',
      hint: 'Run: cd backend && npm run setup-db',
      error: err.message,
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong' });
});

async function start() {
  try {
    await pool.query('SELECT 1');
    console.log(`Database connected: ${process.env.DB_NAME || 'dmv_permit_test'}`);
  } catch (err) {
    console.error('\nDatabase connection failed:', err.message);
    console.error('Fix: set DB_PASSWORD in backend/.env, then run: npm run setup-db\n');
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start();
