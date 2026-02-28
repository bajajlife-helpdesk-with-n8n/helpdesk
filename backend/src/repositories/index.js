const db = require('../config/database');

class CommentRepository {
    async findByTicketId(ticketId) {
        return db('ticket_comments')
            .select('ticket_comments.*', 'users.full_name as user_name', 'users.email as user_email')
            .join('users', 'ticket_comments.user_id', 'users.id')
            .where('ticket_id', ticketId)
            .orderBy('created_at', 'asc');
    }

    async create(commentData) {
        const [comment] = await db('ticket_comments').insert(commentData).returning('*');
        return comment;
    }

    async delete(id) {
        return db('ticket_comments').where({ id }).del();
    }
}

class AttachmentRepository {
    async findByTicketId(ticketId) {
        return db('attachments')
            .select('attachments.*', 'users.full_name as uploaded_by_name')
            .join('users', 'attachments.uploaded_by', 'users.id')
            .where('ticket_id', ticketId)
            .orderBy('created_at', 'desc');
    }

    async create(attachmentData) {
        const [attachment] = await db('attachments').insert(attachmentData).returning('*');
        return attachment;
    }

    async findById(id) {
        return db('attachments').where({ id }).first();
    }

    async delete(id) {
        return db('attachments').where({ id }).del();
    }
}

class CategoryRepository {
    async findAll() {
        return db('categories').select('*').orderBy('name');
    }

    async findById(id) {
        return db('categories').where({ id }).first();
    }

    async create(data) {
        const [category] = await db('categories').insert(data).returning('*');
        return category;
    }

    async update(id, data) {
        const [category] = await db('categories').where({ id }).update(data).returning('*');
        return category;
    }

    async delete(id) {
        return db('categories').where({ id }).del();
    }
}

class AssignmentRuleRepository {
    async findAll() {
        return db('assignment_rules')
            .select('assignment_rules.*', 'categories.name as category_name', 'users.full_name as agent_name')
            .leftJoin('categories', 'assignment_rules.category_id', 'categories.id')
            .join('users', 'assignment_rules.agent_id', 'users.id')
            .orderBy('assignment_rules.priority');
    }

    async findByCategoryId(categoryId) {
        return db('assignment_rules')
            .select('assignment_rules.*', 'users.full_name as agent_name')
            .join('users', 'assignment_rules.agent_id', 'users.id')
            .where('category_id', categoryId)
            .where('is_active', true)
            .orderBy('priority');
    }

    async create(data) {
        const [rule] = await db('assignment_rules').insert(data).returning('*');
        return rule;
    }

    async update(id, data) {
        const [rule] = await db('assignment_rules').where({ id }).update(data).returning('*');
        return rule;
    }

    async delete(id) {
        return db('assignment_rules').where({ id }).del();
    }
}

class EscalationLogRepository {
    async create(data) {
        const [log] = await db('escalation_logs').insert(data).returning('*');
        return log;
    }

    async findByTicketId(ticketId) {
        return db('escalation_logs').where('ticket_id', ticketId).orderBy('escalated_at', 'desc');
    }
}

class SlaConfigRepository {
    async findAll() {
        return db('sla_configs').select('*').orderBy('response_hours');
    }

    async findByPriority(priority) {
        return db('sla_configs').where({ priority }).first();
    }

    async upsert(data) {
        const existing = await this.findByPriority(data.priority);
        if (existing) {
            const [config] = await db('sla_configs').where({ priority: data.priority }).update(data).returning('*');
            return config;
        }
        const [config] = await db('sla_configs').insert(data).returning('*');
        return config;
    }
}

module.exports = {
    commentRepository: new CommentRepository(),
    attachmentRepository: new AttachmentRepository(),
    categoryRepository: new CategoryRepository(),
    assignmentRuleRepository: new AssignmentRuleRepository(),
    escalationLogRepository: new EscalationLogRepository(),
    slaConfigRepository: new SlaConfigRepository(),
};
