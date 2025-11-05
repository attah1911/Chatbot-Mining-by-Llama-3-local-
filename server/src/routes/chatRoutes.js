const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authMiddleware } = require('../middleware/auth');
const { chatValidation } = require('../middleware/validator');

router.post('/conversations', authMiddleware, chatValidation.createConversation, chatController.createConversation);
router.get('/conversations', authMiddleware, chatController.getConversations);
router.get('/conversations/:conversationId/messages', authMiddleware, chatValidation.getMessages, chatController.getMessages);
router.post('/messages', authMiddleware, chatValidation.sendMessage, chatController.sendMessage);
router.delete('/conversations/:conversationId', authMiddleware, chatController.deleteConversation);

module.exports = router;
