const jwt = require('jsonwebtoken');
const config = require('../config');
const logger = require('../config/logger');

const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Access token required' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, config.jwt.secret);
        req.user = decoded;
        next();
    } catch (err) {
        logger.warn('Authentication failed', { error: err.message });
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
};

module.exports = authenticate;
