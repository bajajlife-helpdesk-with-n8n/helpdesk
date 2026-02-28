const logger = require('../config/logger');

const errorHandler = (err, req, res, _next) => {
    logger.error('Unhandled error', {
        error: err.message,
        stack: err.stack,
        path: req.originalUrl,
        method: req.method,
    });

    if (err.name === 'ValidationError') {
        return res.status(400).json({ error: err.message });
    }

    if (err.name === 'UnauthorizedError') {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    if (err.code === '23505') {
        return res.status(409).json({ error: 'Resource already exists' });
    }

    if (err.code === '23503') {
        return res.status(400).json({ error: 'Referenced resource not found' });
    }

    const statusCode = err.statusCode || 500;
    const message = statusCode === 500 ? 'Internal server error' : err.message;

    res.status(statusCode).json({ error: message });
};

module.exports = errorHandler;
