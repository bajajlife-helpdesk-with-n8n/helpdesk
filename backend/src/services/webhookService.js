const axios = require('axios');
const config = require('../config');
const logger = require('../config/logger');

class WebhookService {
    async triggerTicketLifecycle(payload) {
        return this._post(config.n8n.webhooks.ticketLifecycle, payload);
    }

    async triggerAutoAssign(payload) {
        return this._post(config.n8n.webhooks.autoAssign, payload);
    }

    async triggerNotification(payload) {
        return this._post(config.n8n.webhooks.notification, payload);
    }

    async triggerSlaCheck(payload) {
        return this._post(config.n8n.webhooks.slaCheck, payload);
    }

    async _post(url, payload) {
        try {
            const response = await axios.post(url, payload, {
                timeout: 10000,
                headers: { 'Content-Type': 'application/json' },
            });
            logger.info('Webhook triggered successfully', { url, status: response.status });
            return response.data;
        } catch (err) {
            logger.error('Webhook trigger failed', {
                url,
                error: err.message,
                status: err.response?.status,
            });
            // Don't throw — webhook failures shouldn't break the main flow
            return null;
        }
    }
}

module.exports = new WebhookService();
