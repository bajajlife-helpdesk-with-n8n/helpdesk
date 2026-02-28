const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');
const commentController = require('../controllers/commentController');
const attachmentController = require('../controllers/attachmentController');
const authenticate = require('../middleware/auth');
const auditLogger = require('../middleware/auditLogger');

// All ticket routes require authentication
router.use(authenticate);

// Tickets
router.get('/', (req, res, next) => ticketController.getAll(req, res, next));
router.post('/', auditLogger('ticket'), (req, res, next) => ticketController.create(req, res, next));
router.get('/stats', (req, res, next) => ticketController.getStats(req, res, next));
router.get('/:id', (req, res, next) => ticketController.getById(req, res, next));
router.put('/:id', auditLogger('ticket'), (req, res, next) => ticketController.update(req, res, next));
router.post('/:id/transition', auditLogger('ticket'), (req, res, next) => ticketController.transitionStatus(req, res, next));
router.get('/:id/history', (req, res, next) => ticketController.getStatusHistory(req, res, next));

// Comments (nested under tickets)
router.get('/:ticketId/comments', (req, res, next) => commentController.getByTicketId(req, res, next));
router.post('/:ticketId/comments', auditLogger('comment'), (req, res, next) => commentController.create(req, res, next));
router.delete('/:ticketId/comments/:id', auditLogger('comment'), (req, res, next) => commentController.delete(req, res, next));

// Attachments (nested under tickets)
const attachmentCtrl = attachmentController;
router.get('/:ticketId/attachments', (req, res, next) => attachmentCtrl.getByTicketId(req, res, next));
router.post('/:ticketId/attachments', attachmentCtrl.getUploadMiddleware(), auditLogger('attachment'), (req, res, next) => attachmentCtrl.upload(req, res, next));
router.get('/:ticketId/attachments/:id/download', (req, res, next) => attachmentCtrl.download(req, res, next));
router.delete('/:ticketId/attachments/:id', auditLogger('attachment'), (req, res, next) => attachmentCtrl.delete(req, res, next));

module.exports = router;
