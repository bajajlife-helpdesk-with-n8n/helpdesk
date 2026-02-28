const db = require('../config/database');

class TicketRepository {
    async findById(id) {
        return db('tickets')
            .select(
                'tickets.*',
                'requester.full_name as requester_name',
                'requester.email as requester_email',
                'assignee.full_name as assignee_name',
                'assignee.email as assignee_email',
                'categories.name as category_name'
            )
            .leftJoin('users as requester', 'tickets.requester_id', 'requester.id')
            .leftJoin('users as assignee', 'tickets.assignee_id', 'assignee.id')
            .leftJoin('categories', 'tickets.category_id', 'categories.id')
            .where('tickets.id', id)
            .first();
    }

    async findAll(filters = {}, pagination = { page: 1, limit: 20 }) {
        const query = db('tickets')
            .select(
                'tickets.*',
                'requester.full_name as requester_name',
                'assignee.full_name as assignee_name',
                'categories.name as category_name'
            )
            .leftJoin('users as requester', 'tickets.requester_id', 'requester.id')
            .leftJoin('users as assignee', 'tickets.assignee_id', 'assignee.id')
            .leftJoin('categories', 'tickets.category_id', 'categories.id');

        if (filters.status) query.where('tickets.status', filters.status);
        if (filters.priority) query.where('tickets.priority', filters.priority);
        if (filters.categoryId) query.where('tickets.category_id', filters.categoryId);
        if (filters.assigneeId) query.where('tickets.assignee_id', filters.assigneeId);
        if (filters.requesterId) query.where('tickets.requester_id', filters.requesterId);
        if (filters.search) {
            query.where(function () {
                this.where('tickets.title', 'ilike', `%${filters.search}%`)
                    .orWhere('tickets.description', 'ilike', `%${filters.search}%`);
            });
        }

        const offset = (pagination.page - 1) * pagination.limit;
        const [countResult] = await query.clone().clearSelect().count('tickets.id as total');
        const tickets = await query.orderBy('tickets.created_at', 'desc').limit(pagination.limit).offset(offset);

        return {
            tickets,
            total: parseInt(countResult.total, 10),
            page: pagination.page,
            limit: pagination.limit,
            totalPages: Math.ceil(parseInt(countResult.total, 10) / pagination.limit),
        };
    }

    async create(ticketData) {
        const [ticket] = await db('tickets').insert(ticketData).returning('*');
        return ticket;
    }

    async update(id, ticketData) {
        const [ticket] = await db('tickets').where({ id }).update(ticketData).returning('*');
        return ticket;
    }

    async delete(id) {
        return db('tickets').where({ id }).del();
    }

    async getStatusHistory(ticketId) {
        return db('ticket_status_history')
            .select('ticket_status_history.*', 'users.full_name as changed_by_name')
            .join('users', 'ticket_status_history.changed_by', 'users.id')
            .where('ticket_id', ticketId)
            .orderBy('created_at', 'desc');
    }

    async addStatusHistory(entry) {
        const [record] = await db('ticket_status_history').insert(entry).returning('*');
        return record;
    }

    async getOverdueTickets(thresholdHours) {
        return db('tickets')
            .whereNotIn('status', ['done', 'resolved'])
            .where('updated_at', '<', db.raw(`NOW() - INTERVAL '${thresholdHours} hours'`))
            .select('*');
    }

    async getStats() {
        const statusCounts = await db('tickets').select('status').count('id as count').groupBy('status');
        const priorityCounts = await db('tickets').select('priority').count('id as count').groupBy('priority');
        const totalTickets = await db('tickets').count('id as count').first();
        const openTickets = await db('tickets').whereNotIn('status', ['done', 'resolved']).count('id as count').first();

        return {
            total: parseInt(totalTickets.count, 10),
            open: parseInt(openTickets.count, 10),
            byStatus: statusCounts.reduce((acc, s) => { acc[s.status] = parseInt(s.count, 10); return acc; }, {}),
            byPriority: priorityCounts.reduce((acc, p) => { acc[p.priority] = parseInt(p.count, 10); return acc; }, {}),
        };
    }
}

module.exports = new TicketRepository();
