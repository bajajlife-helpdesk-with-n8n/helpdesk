require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const config = require('./config');
const logger = require('./config/logger');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');

// Route imports
const authRoutes = require('./routes/authRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const adminRoutes = require('./routes/adminRoutes');
const webhookRoutes = require('./routes/webhookRoutes');

// SLA Service for periodic checks
const slaService = require('./services/slaService');

const app = express();

// ── Security & Parsing ──────────────────────────
app.use(helmet());
app.use(cors({ origin: config.cors.origin, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use('/api/', apiLimiter);

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '..', config.upload.dir)));

// ── Routes ──────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/webhooks', webhookRoutes);

// Health endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', version: '1.0.0', timestamp: new Date().toISOString() });
});

// ── Error Handler (must be last) ────────────────
app.use(errorHandler);

// ── SLA Check Interval (every hour) ─────────────
const SLA_CHECK_INTERVAL = 60 * 60 * 1000; // 1 hour
setInterval(() => {
    slaService.checkAndEscalate().catch((err) => {
        logger.error('SLA check failed', { error: err.message });
    });
}, SLA_CHECK_INTERVAL);

// ── Start Server ────────────────────────────────
const PORT = config.port;
app.listen(PORT, () => {
    logger.info(`Help-Desk API server running on port ${PORT}`);
    logger.info(`Environment: ${config.nodeEnv}`);
});

module.exports = app;
