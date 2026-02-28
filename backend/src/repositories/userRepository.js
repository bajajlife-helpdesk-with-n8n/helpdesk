const db = require('../config/database');

class UserRepository {
    async findById(id) {
        return db('users').select('users.*', 'roles.name as role').join('roles', 'users.role_id', 'roles.id').where('users.id', id).first();
    }

    async findByEmail(email) {
        return db('users').select('users.*', 'roles.name as role').join('roles', 'users.role_id', 'roles.id').where('users.email', email).first();
    }

    async findAll(filters = {}) {
        const query = db('users').select('users.id', 'users.email', 'users.full_name', 'users.is_active', 'users.department', 'users.phone', 'users.created_at', 'roles.name as role').join('roles', 'users.role_id', 'roles.id');
        if (filters.role) query.where('roles.name', filters.role);
        if (filters.isActive !== undefined) query.where('users.is_active', filters.isActive);
        return query.orderBy('users.created_at', 'desc');
    }

    async create(userData) {
        const [user] = await db('users').insert(userData).returning('*');
        return user;
    }

    async update(id, userData) {
        const [user] = await db('users').where({ id }).update(userData).returning('*');
        return user;
    }

    async getAgentTicketCount(agentId) {
        const result = await db('tickets').where({ assignee_id: agentId }).whereNotIn('status', ['done', 'resolved']).count('id as count').first();
        return parseInt(result.count, 10);
    }

    async getRoles() {
        return db('roles').select('*').orderBy('id');
    }
}

module.exports = new UserRepository();
