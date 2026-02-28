const logger = require('../config/logger');

const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Authentication required' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            logger.warn('Authorization failed', {
                userId: req.user.id,
                role: req.user.role,
                requiredRoles: allowedRoles,
                path: req.originalUrl,
            });
            return res.status(403).json({ error: 'Insufficient permissions' });
        }

        next();
    };
};

module.exports = authorize;
