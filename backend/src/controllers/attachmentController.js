const multer = require('multer');
const path = require('path');
const fs = require('fs');
const config = require('../config');
const { attachmentRepository } = require('../repositories');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = path.join(config.upload.dir, req.params.ticketId || 'general');
        fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    },
});

const upload = multer({
    storage,
    limits: { fileSize: config.upload.maxFileSize },
});

class AttachmentController {
    getUploadMiddleware() {
        return upload.single('file');
    }

    async getByTicketId(req, res, next) {
        try {
            const attachments = await attachmentRepository.findByTicketId(req.params.ticketId);
            res.json(attachments);
        } catch (err) {
            next(err);
        }
    }

    async upload(req, res, next) {
        try {
            if (!req.file) return res.status(400).json({ error: 'File is required' });

            const attachment = await attachmentRepository.create({
                ticket_id: req.params.ticketId,
                comment_id: req.body.commentId || null,
                filename: req.file.originalname,
                filepath: req.file.path,
                mimetype: req.file.mimetype,
                size_bytes: req.file.size,
                uploaded_by: req.user.id,
            });

            res.status(201).json(attachment);
        } catch (err) {
            next(err);
        }
    }

    async download(req, res, next) {
        try {
            const attachment = await attachmentRepository.findById(req.params.id);
            if (!attachment) return res.status(404).json({ error: 'Attachment not found' });
            res.download(attachment.filepath, attachment.filename);
        } catch (err) {
            next(err);
        }
    }

    async delete(req, res, next) {
        try {
            const attachment = await attachmentRepository.findById(req.params.id);
            if (!attachment) return res.status(404).json({ error: 'Attachment not found' });
            if (fs.existsSync(attachment.filepath)) fs.unlinkSync(attachment.filepath);
            await attachmentRepository.delete(req.params.id);
            res.status(204).send();
        } catch (err) {
            next(err);
        }
    }
}

module.exports = new AttachmentController();
