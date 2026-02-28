const ticketRepository = require('../repositories/ticketRepository');
const { escalationLogRepository } = require('../repositories');
const webhookService = require('./webhookService');
const logger = require('../config/logger');

class SlaService {
    async checkAndEscalate() {
        logger.info('Running SLA escalation check...');

        // Level 1: 24 hours — Notify Supervisor
        const level1Tickets = await ticketRepository.getOverdueTickets(24);
        for (const ticket of level1Tickets) {
            if (ticket.escalation_level === 'none') {
                await ticketRepository.update(ticket.id, { escalation_level: 'level_1' });
                await escalationLogRepository.create({
                    ticket_id: ticket.id,
                    level: 'level_1',
                    reason: 'No activity for 24 hours',
                });
                await webhookService.triggerNotification({
                    event: 'sla_warning',
                    ticketId: ticket.id,
                    level: 'level_1',
                    message: 'Ticket inactive for 24 hours - Supervisor notified',
                });
                logger.info('SLA Level 1 escalation', { ticketId: ticket.id });
            }
        }

        // Level 2: 48 hours — Auto escalate status
        const level2Tickets = await ticketRepository.getOverdueTickets(48);
        for (const ticket of level2Tickets) {
            if (ticket.escalation_level === 'level_1') {
                await ticketRepository.update(ticket.id, {
                    escalation_level: 'level_2',
                    status: 'escalated',
                    escalated_at: new Date(),
                });
                await escalationLogRepository.create({
                    ticket_id: ticket.id,
                    level: 'level_2',
                    reason: 'No activity for 48 hours - Auto escalated',
                });
                await webhookService.triggerTicketLifecycle({
                    event: 'sla_auto_escalation',
                    transition: { from: ticket.status, to: 'escalated' },
                    ticket: { ...ticket, status: 'escalated' },
                    triggeredBy: 'system',
                });
                logger.info('SLA Level 2 escalation', { ticketId: ticket.id });
            }
        }

        // Level 3: 72 hours — Notify Admin + mark High Priority
        const level3Tickets = await ticketRepository.getOverdueTickets(72);
        for (const ticket of level3Tickets) {
            if (ticket.escalation_level === 'level_2') {
                await ticketRepository.update(ticket.id, {
                    escalation_level: 'level_3',
                    priority: 'critical',
                });
                await escalationLogRepository.create({
                    ticket_id: ticket.id,
                    level: 'level_3',
                    reason: 'No activity for 72 hours - Admin notified, priority set to critical',
                });
                await webhookService.triggerNotification({
                    event: 'sla_critical',
                    ticketId: ticket.id,
                    level: 'level_3',
                    message: 'Ticket inactive for 72 hours - Admin notified, priority elevated to critical',
                });
                logger.info('SLA Level 3 escalation', { ticketId: ticket.id });
            }
        }
    }
}

module.exports = new SlaService();
