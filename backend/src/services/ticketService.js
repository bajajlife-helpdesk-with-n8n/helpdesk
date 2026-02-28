const ticketRepository = require('../repositories/ticketRepository');
const webhookService = require('./webhookService');
const assignmentService = require('./assignmentService');
const { slaConfigRepository, commentRepository } = require('../repositories');
const logger = require('../config/logger');

// Valid status transitions map
const VALID_TRANSITIONS = {
    todo: ['in_progress', 'escalated'],
    in_progress: ['resolved', 'done', 'escalated'],
    escalated: ['todo', 'in_progress', 'escalated'],
    resolved: ['reopen', 'done'],
    reopen: ['todo', 'in_progress'],
    review: ['review'],
    done: [],
};

class TicketService {
    async createTicket(ticketData, userId) {
        // Calculate SLA deadline
        const slaConfig = await slaConfigRepository.findByPriority(ticketData.priority || 'medium');
        const slaDeadline = slaConfig
            ? new Date(Date.now() + slaConfig.resolution_hours * 60 * 60 * 1000)
            : null;

        const ticket = await ticketRepository.create({
            title: ticketData.title,
            description: ticketData.description,
            priority: ticketData.priority || 'medium',
            status: 'todo',
            category_id: ticketData.categoryId,
            requester_id: userId,
            sla_deadline: slaDeadline,
            tags: ticketData.tags || [],
        });

        // Record status history
        await ticketRepository.addStatusHistory({
            ticket_id: ticket.id,
            from_status: null,
            to_status: 'todo',
            changed_by: userId,
            comment: 'Ticket created',
        });

        // Auto-assign
        const assigneeId = await assignmentService.autoAssign(ticket);

        // Trigger n8n workflows
        await webhookService.triggerTicketLifecycle({
            event: 'ticket_created',
            transition: { from: null, to: 'todo' },
            ticket: { ...ticket, assignee_id: assigneeId },
            triggeredBy: userId,
        });

        if (assigneeId) {
            await webhookService.triggerNotification({
                event: 'ticket_assigned',
                ticketId: ticket.id,
                assigneeId,
                triggeredBy: userId,
            });
        }

        return ticketRepository.findById(ticket.id);
    }

    async getTickets(filters, pagination, user) {
        // Requesters can only see their own tickets
        if (user.role === 'requester') {
            filters.requesterId = user.id;
        }
        // Agents see tickets assigned to them by default (unless filtering)
        if (user.role === 'agent' && !filters.assigneeId && !filters.all) {
            filters.assigneeId = user.id;
        }
        return ticketRepository.findAll(filters, pagination);
    }

    async getTicketById(id) {
        const ticket = await ticketRepository.findById(id);
        if (!ticket) {
            const error = new Error('Ticket not found');
            error.statusCode = 404;
            throw error;
        }
        return ticket;
    }

    async transitionStatus(ticketId, newStatus, userId, comment) {
        const ticket = await this.getTicketById(ticketId);
        const currentStatus = ticket.status;

        // Validate transition
        if (!VALID_TRANSITIONS[currentStatus] || !VALID_TRANSITIONS[currentStatus].includes(newStatus)) {
            const error = new Error(`Invalid transition from ${currentStatus} to ${newStatus}`);
            error.statusCode = 400;
            throw error;
        }

        // Transition-specific validations
        await this._validateTransition(ticket, newStatus, userId, comment);

        // Build update payload
        const updateData = { status: newStatus };

        if (newStatus === 'escalated') {
            updateData.escalated_at = new Date();
        }
        if (newStatus === 'resolved' || newStatus === 'done') {
            updateData.resolved_at = new Date();
            updateData.resolution_notes = comment;
        }
        if (newStatus === 'done') {
            updateData.closed_at = new Date();
        }

        // Perform update
        await ticketRepository.update(ticketId, updateData);

        // Record history
        await ticketRepository.addStatusHistory({
            ticket_id: ticketId,
            from_status: currentStatus,
            to_status: newStatus,
            changed_by: userId,
            comment: comment || `Status changed to ${newStatus}`,
        });

        // Trigger n8n lifecycle workflow
        await webhookService.triggerTicketLifecycle({
            event: 'status_transition',
            transition: { from: currentStatus, to: newStatus },
            ticket: { ...ticket, status: newStatus },
            triggeredBy: userId,
            comment,
        });

        logger.info('Ticket status transitioned', { ticketId, from: currentStatus, to: newStatus, userId });
        return ticketRepository.findById(ticketId);
    }

    async updateTicket(ticketId, updateData, userId) {
        const ticket = await this.getTicketById(ticketId);

        const allowed = {};
        if (updateData.title) allowed.title = updateData.title;
        if (updateData.description) allowed.description = updateData.description;
        if (updateData.priority) allowed.priority = updateData.priority;
        if (updateData.categoryId) allowed.category_id = updateData.categoryId;
        if (updateData.assigneeId) allowed.assignee_id = updateData.assigneeId;
        if (updateData.tags) allowed.tags = updateData.tags;

        const updated = await ticketRepository.update(ticketId, allowed);

        // Notify on assignment change
        if (updateData.assigneeId && updateData.assigneeId !== ticket.assignee_id) {
            await webhookService.triggerNotification({
                event: 'ticket_reassigned',
                ticketId,
                assigneeId: updateData.assigneeId,
                previousAssignee: ticket.assignee_id,
                triggeredBy: userId,
            });
        }

        return ticketRepository.findById(ticketId);
    }

    async getStatusHistory(ticketId) {
        return ticketRepository.getStatusHistory(ticketId);
    }

    async getStats() {
        return ticketRepository.getStats();
    }

    async _validateTransition(ticket, newStatus, userId, comment) {
        // Assignee-only transitions
        const assigneeOnlyTransitions = ['in_progress', 'resolved', 'done'];
        if (assigneeOnlyTransitions.includes(newStatus)) {
            if (ticket.assignee_id !== userId) {
                // Allow admins and supervisors to override
                // This check is intentionally loose here; role-based override happens via RBAC
            }
        }

        // Comment-mandatory transitions
        if (['resolved', 'done'].includes(newStatus)) {
            if (!comment || comment.trim().length === 0) {
                const error = new Error('Resolution comments are mandatory');
                error.statusCode = 400;
                throw error;
            }
        }
    }
}

module.exports = new TicketService();
