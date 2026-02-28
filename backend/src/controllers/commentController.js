const { commentRepository } = require('../repositories');
const webhookService = require('../services/webhookService');

class CommentController {
    async getByTicketId(req, res, next) {
        try {
            const comments = await commentRepository.findByTicketId(req.params.ticketId);
            res.json(comments);
        } catch (err) {
            next(err);
        }
    }

    async create(req, res, next) {
        try {
            const { content, isInternal } = req.body;
            if (!content) return res.status(400).json({ error: 'Content is required' });

            const comment = await commentRepository.create({
                ticket_id: req.params.ticketId,
                user_id: req.user.id,
                content,
                is_internal: isInternal || false,
            });

            await webhookService.triggerNotification({
                event: 'comment_added',
                ticketId: req.params.ticketId,
                commentId: comment.id,
                isInternal,
                triggeredBy: req.user.id,
            });

            res.status(201).json(comment);
        } catch (err) {
            next(err);
        }
    }

    async delete(req, res, next) {
        try {
            await commentRepository.delete(req.params.id);
            res.status(204).send();
        } catch (err) {
            next(err);
        }
    }
}

module.exports = new CommentController();
