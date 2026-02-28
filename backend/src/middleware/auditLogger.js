const db = require('../config/database');
const logger = require('../config/logger');

const auditLogger = (entityType) => {
    return async (req, res, next) => {
        const originalJson = res.json.bind(res);

        res.json = function (data) {
            if (req.method !== 'GET' && res.statusCode < 400) {
                const auditEntry = {
                    entity_type: entityType,
                    entity_id: req.params.id || (data && data.id) || 'unknown',
                    action: `${req.method} ${req.originalUrl}`,
                    old_values: req._auditOldValues || null,
                    new_values: req.body || null,
                    performed_by: req.user ? req.user.id : null,
                    ip_address: req.ip,
                    user_agent: req.get('user-agent'),
                };

                db('audit_logs')
                    .insert(auditEntry)
                    .catch((err) => logger.error('Audit log insert failed', { error: err.message }));
            }

            return originalJson(data);
        };

        next();
    };
};

module.exports = auditLogger;
