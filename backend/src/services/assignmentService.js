const ticketRepository = require('../repositories/ticketRepository');
const userRepository = require('../repositories/userRepository');
const { assignmentRuleRepository } = require('../repositories');
const logger = require('../config/logger');

class AssignmentService {
    async autoAssign(ticket) {
        try {
            const rules = await assignmentRuleRepository.findByCategoryId(ticket.category_id);
            if (!rules || rules.length === 0) {
                logger.warn('No assignment rules found for category', { categoryId: ticket.category_id });
                return null;
            }

            // Find agent with lowest current load under their max
            let bestAgent = null;
            let lowestLoad = Infinity;

            for (const rule of rules) {
                const currentLoad = await userRepository.getAgentTicketCount(rule.agent_id);
                if (currentLoad < rule.max_load && currentLoad < lowestLoad) {
                    lowestLoad = currentLoad;
                    bestAgent = rule.agent_id;
                }
            }

            if (bestAgent) {
                await ticketRepository.update(ticket.id, { assignee_id: bestAgent });
                logger.info('Ticket auto-assigned', { ticketId: ticket.id, agentId: bestAgent, load: lowestLoad });
                return bestAgent;
            }

            logger.warn('All agents at capacity', { categoryId: ticket.category_id });
            return null;
        } catch (err) {
            logger.error('Auto-assignment failed', { ticketId: ticket.id, error: err.message });
            return null;
        }
    }
}

module.exports = new AssignmentService();
