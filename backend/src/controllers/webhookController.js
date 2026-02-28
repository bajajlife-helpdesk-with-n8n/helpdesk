const ticketService = require('../services/ticketService');
const logger = require('../config/logger');

class WebhookController {
    // Receive callbacks from n8n
    async handleN8nCallback(req, res, next) {
        try {
            const { action, ticketId, data } = req.body;
            logger.info('n8n callback received', { action, ticketId });

            switch (action) {
                case 'update_ticket':
                    if (ticketId && data) {
                        const ticketRepo = require('../repositories/ticketRepository');
                        await ticketRepo.update(ticketId, data);
                    }
                    break;

                case 'escalate':
                    if (ticketId) {
                        await ticketService.transitionStatus(ticketId, 'escalated', 'system', data?.reason || 'Escalated by workflow');
                    }
                    break;

                case 'auto_assign_result':
                    if (ticketId && data?.assigneeId) {
                        const ticketRepo = require('../repositories/ticketRepository');
                        await ticketRepo.update(ticketId, { assignee_id: data.assigneeId });
                    }
                    break;

                default:
                    logger.warn('Unknown n8n callback action', { action });
            }

            res.json({ success: true });
        } catch (err) {
            next(err);
        }
    }

    // Health check for n8n connectivity
    async healthCheck(req, res) {
        res.json({ status: 'ok', timestamp: new Date().toISOString() });
    }
}

module.exports = new WebhookController();
