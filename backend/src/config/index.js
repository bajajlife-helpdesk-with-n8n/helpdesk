require('dotenv').config();

const config = {
    port: parseInt(process.env.PORT, 10) || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',

    db: {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT, 10) || 5432,
        name: process.env.DB_NAME || 'helpdesk',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
    },

    jwt: {
        secret: process.env.JWT_SECRET || 'default-dev-secret',
        expiresIn: process.env.JWT_EXPIRES_IN || '24h',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    },

    n8n: {
        baseUrl: process.env.N8N_BASE_URL || 'http://localhost:5678',
        webhooks: {
            ticketLifecycle: process.env.N8N_WEBHOOK_TICKET_LIFECYCLE || 'http://localhost:5678/webhook/ticket-lifecycle',
            autoAssign: process.env.N8N_WEBHOOK_AUTO_ASSIGN || 'http://localhost:5678/webhook/auto-assign',
            notification: process.env.N8N_WEBHOOK_NOTIFICATION || 'http://localhost:5678/webhook/notification',
            slaCheck: process.env.N8N_WEBHOOK_SLA_CHECK || 'http://localhost:5678/webhook/sla-check',
        },
    },

    upload: {
        dir: process.env.UPLOAD_DIR || './uploads',
        maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 10 * 1024 * 1024,
    },

    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
        max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
    },

    cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
    },

    logLevel: process.env.LOG_LEVEL || 'info',
};

module.exports = config;
