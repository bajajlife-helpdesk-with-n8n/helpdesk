const ticketService = require('../services/ticketService');

class TicketController {
    async create(req, res, next) {
        try {
            const ticket = await ticketService.createTicket(req.body, req.user.id);
            res.status(201).json(ticket);
        } catch (err) {
            next(err);
        }
    }

    async getAll(req, res, next) {
        try {
            const filters = {
                status: req.query.status,
                priority: req.query.priority,
                categoryId: req.query.categoryId,
                assigneeId: req.query.assigneeId,
                requesterId: req.query.requesterId,
                search: req.query.search,
                all: req.query.all === 'true',
            };
            const pagination = {
                page: parseInt(req.query.page, 10) || 1,
                limit: parseInt(req.query.limit, 10) || 20,
            };
            const result = await ticketService.getTickets(filters, pagination, req.user);
            res.json(result);
        } catch (err) {
            next(err);
        }
    }

    async getById(req, res, next) {
        try {
            const ticket = await ticketService.getTicketById(req.params.id);
            res.json(ticket);
        } catch (err) {
            next(err);
        }
    }

    async update(req, res, next) {
        try {
            const ticket = await ticketService.updateTicket(req.params.id, req.body, req.user.id);
            res.json(ticket);
        } catch (err) {
            next(err);
        }
    }

    async transitionStatus(req, res, next) {
        try {
            const { status, comment } = req.body;
            if (!status) {
                return res.status(400).json({ error: 'Target status is required' });
            }
            const ticket = await ticketService.transitionStatus(req.params.id, status, req.user.id, comment);
            res.json(ticket);
        } catch (err) {
            next(err);
        }
    }

    async getStatusHistory(req, res, next) {
        try {
            const history = await ticketService.getStatusHistory(req.params.id);
            res.json(history);
        } catch (err) {
            next(err);
        }
    }

    async getStats(req, res, next) {
        try {
            const stats = await ticketService.getStats();
            res.json(stats);
        } catch (err) {
            next(err);
        }
    }
}

module.exports = new TicketController();
