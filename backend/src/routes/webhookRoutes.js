const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');

router.post('/n8n/callback', (req, res, next) => webhookController.handleN8nCallback(req, res, next));
router.get('/health', (req, res) => webhookController.healthCheck(req, res));

module.exports = router;
