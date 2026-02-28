const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const auditLogger = require('../middleware/auditLogger');

router.use(authenticate);

// Categories (accessible to all authenticated users for reading)
router.get('/categories', (req, res, next) => adminController.getCategories(req, res, next));
router.post('/categories', authorize('admin'), auditLogger('category'), (req, res, next) => adminController.createCategory(req, res, next));
router.put('/categories/:id', authorize('admin'), auditLogger('category'), (req, res, next) => adminController.updateCategory(req, res, next));
router.delete('/categories/:id', authorize('admin'), auditLogger('category'), (req, res, next) => adminController.deleteCategory(req, res, next));

// Assignment Rules (admin & supervisor only)
router.get('/assignment-rules', authorize('admin', 'supervisor'), (req, res, next) => adminController.getAssignmentRules(req, res, next));
router.post('/assignment-rules', authorize('admin'), auditLogger('assignment_rule'), (req, res, next) => adminController.createAssignmentRule(req, res, next));
router.put('/assignment-rules/:id', authorize('admin'), auditLogger('assignment_rule'), (req, res, next) => adminController.updateAssignmentRule(req, res, next));
router.delete('/assignment-rules/:id', authorize('admin'), auditLogger('assignment_rule'), (req, res, next) => adminController.deleteAssignmentRule(req, res, next));

// SLA Configs (admin only)
router.get('/sla-configs', authorize('admin', 'supervisor'), (req, res, next) => adminController.getSlaConfigs(req, res, next));
router.post('/sla-configs', authorize('admin'), auditLogger('sla_config'), (req, res, next) => adminController.upsertSlaConfig(req, res, next));

// Users (admin & supervisor)
router.get('/users', authorize('admin', 'supervisor'), (req, res, next) => adminController.getUsers(req, res, next));
router.put('/users/:id', authorize('admin'), auditLogger('user'), (req, res, next) => adminController.updateUser(req, res, next));
router.get('/roles', authenticate, (req, res, next) => adminController.getRoles(req, res, next));

module.exports = router;
