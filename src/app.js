const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const leaderRoutes = require('./routes/leaderRoutes');
const valueRoutes = require('./routes/valueRoutes');
const inquiryRoutes = require('./routes/inquiryRoutes');
const settingRoutes = require('./routes/settingRoutes');

const app = express();

// Required behind HTTPS reverse proxies (Vercel, Render, Railway, Cloudflare)
app.set('trust proxy', 1);

// Security & Parsing Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static Frontend Assets
app.use(express.static(path.join(__dirname, '..', 'public')));

// Health Check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'The City Developments API (Supabase)', timestamp: new Date().toISOString() });
});

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/leaders', leaderRoutes);
app.use('/api/values', valueRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/settings', settingRoutes);

// Dedicated Page Routes (for standalone Node server)
app.get('/admin', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'admin.html'));
});

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Unified Error Handler
app.use(errorHandler);

module.exports = app;
