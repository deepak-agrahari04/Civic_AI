require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./config/db');
const { errorHandler } = require('./middleware/errorMiddleware');
const ContactMessage = require('./models/ContactMessage');
const mongoose = require('mongoose');
const { serveEvidence } = require('./services/evidenceStorage');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('Set JWT_SECRET to a random secret of at least 32 characters.');
}

// Connect to MongoDB
connectDB();

const app = express();
if (process.env.RENDER === 'true') app.set('trust proxy', 1);

// Security and utility middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        mediaSrc: ["'self'", 'blob:'],
      },
    },
    crossOriginResourcePolicy: false, // Allow loading uploaded images in frontend
  })
);

app.use(
  cors({
    origin: process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Serve uploaded files statically
if (process.env.UPLOAD_STORAGE === 'gridfs') app.get('/uploads/:filename', serveEvidence);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ status: 'DATABASE_UNAVAILABLE' });
  res.json({
    status: 'HEALTHY',
    service: 'CivicAI API Service',
    timestamp: new Date(),
    governmentIntegration: process.env.MOCK_GOVERNMENT_INTEGRATION === 'true' ? 'MOCK_ADAPTER_ACTIVE' : 'PRODUCTION',
    aiStatus: process.env.GEMINI_API_KEY ? 'GEMINI_1.5_ONLINE' : 'HEURISTIC_DETERMINISTIC_ACTIVE',
  });
});

// Mount Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/travel', require('./routes/travelRoutes'));

// Public contact inquiry endpoint
app.post('/api/contact', async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required.' });
    }
    const saved = await ContactMessage.create({ name, email, subject, message });
    res.status(201).json({ success: true, message: 'Message received successfully.', data: saved });
  } catch (err) {
    next(err);
  }
});

if (process.env.NODE_ENV === 'production') {
  const clientDist = path.resolve(__dirname, '../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (/^\/(api|uploads|assets)(\/|$)/.test(req.path) || !req.accepts('html') || path.extname(req.path)) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`[CivicAI] Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`[CivicAI] API available at http://localhost:${PORT}/api/health`);
});

process.on('unhandledRejection', (err) => {
  console.error(`[CivicAI Unhandled Error]: ${err.message}`);
});

module.exports = app;
