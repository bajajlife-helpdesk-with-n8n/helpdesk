const { categoryRepository, assignmentRuleRepository, slaConfigRepository } = require('../repositories');
const userRepository = require('../repositories/userRepository');

class AdminController {
    // === Categories ===
    async getCategories(req, res, next) {
        try {
            const categories = await categoryRepository.findAll();
            res.json(categories);
        } catch (err) { next(err); }
    }

    async createCategory(req, res, next) {
        try {
            const { name, description } = req.body;
            if (!name) return res.status(400).json({ error: 'Name is required' });
            const category = await categoryRepository.create({ name, description });
            res.status(201).json(category);
        } catch (err) { next(err); }
    }

    async updateCategory(req, res, next) {
        try {
            const category = await categoryRepository.update(req.params.id, req.body);
            if (!category) return res.status(404).json({ error: 'Category not found' });
            res.json(category);
        } catch (err) { next(err); }
    }

    async deleteCategory(req, res, next) {
        try {
            await categoryRepository.delete(req.params.id);
            res.status(204).send();
        } catch (err) { next(err); }
    }

    // === Assignment Rules ===
    async getAssignmentRules(req, res, next) {
        try {
            const rules = await assignmentRuleRepository.findAll();
            res.json(rules);
        } catch (err) { next(err); }
    }

    async createAssignmentRule(req, res, next) {
        try {
            const { categoryId, agentId, priority, maxLoad } = req.body;
            if (!agentId) return res.status(400).json({ error: 'Agent ID is required' });
            const rule = await assignmentRuleRepository.create({
                category_id: categoryId,
                agent_id: agentId,
                priority: priority || 0,
                max_load: maxLoad || 10,
            });
            res.status(201).json(rule);
        } catch (err) { next(err); }
    }

    async updateAssignmentRule(req, res, next) {
        try {
            const rule = await assignmentRuleRepository.update(req.params.id, {
                category_id: req.body.categoryId,
                agent_id: req.body.agentId,
                priority: req.body.priority,
                max_load: req.body.maxLoad,
                is_active: req.body.isActive,
            });
            res.json(rule);
        } catch (err) { next(err); }
    }

    async deleteAssignmentRule(req, res, next) {
        try {
            await assignmentRuleRepository.delete(req.params.id);
            res.status(204).send();
        } catch (err) { next(err); }
    }

    // === SLA Configs ===
    async getSlaConfigs(req, res, next) {
        try {
            const configs = await slaConfigRepository.findAll();
            res.json(configs);
        } catch (err) { next(err); }
    }

    async upsertSlaConfig(req, res, next) {
        try {
            const { priority, responseHours, resolutionHours } = req.body;
            if (!priority) return res.status(400).json({ error: 'Priority is required' });
            const config = await slaConfigRepository.upsert({
                priority,
                response_hours: responseHours,
                resolution_hours: resolutionHours,
            });
            res.json(config);
        } catch (err) { next(err); }
    }

    // === Users ===
    async getUsers(req, res, next) {
        try {
            const users = await userRepository.findAll(req.query);
            res.json(users);
        } catch (err) { next(err); }
    }

    async updateUser(req, res, next) {
        try {
            const updateData = {};
            if (req.body.fullName) updateData.full_name = req.body.fullName;
            if (req.body.roleId) updateData.role_id = req.body.roleId;
            if (req.body.isActive !== undefined) updateData.is_active = req.body.isActive;
            if (req.body.department) updateData.department = req.body.department;
            if (req.body.phone) updateData.phone = req.body.phone;

            const user = await userRepository.update(req.params.id, updateData);
            if (!user) return res.status(404).json({ error: 'User not found' });
            res.json(user);
        } catch (err) { next(err); }
    }

    async getRoles(req, res, next) {
        try {
            const roles = await userRepository.getRoles();
            res.json(roles);
        } catch (err) { next(err); }
    }
}

module.exports = new AdminController();
