const { Conversation, Message, User } = require('../models');
const aiService = require('../services/aiService');
const csvService = require('../services/csvService');

class ChatController {
  createConversation = async (req, res) => {
    try {
      const { title } = req.body;
      const userId = req.userId;

      const conversation = await Conversation.create({
        user_id: userId,
        title: title || 'New Conversation'
      });

      res.status(201).json({
        success: true,
        message: 'Conversation created',
        data: { conversation }
      });
    } catch (error) {
      console.error('Create conversation error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create conversation',
        error: error.message
      });
    }
  }

  getConversations = async (req, res) => {
    try {
      const userId = req.userId;

      const conversations = await Conversation.findAll({
        where: { user_id: userId },
        order: [['updated_at', 'DESC']],
        include: [{
          model: Message,
          as: 'messages',
          limit: 1,
          order: [['created_at', 'DESC']],
          attributes: ['content', 'sender', 'created_at']
        }]
      });

      res.json({
        success: true,
        data: { conversations }
      });
    } catch (error) {
      console.error('Get conversations error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch conversations',
        error: error.message
      });
    }
  }

  getMessages = async (req, res) => {
    try {
      const { conversationId } = req.params;
      const userId = req.userId;

      const conversation = await Conversation.findOne({
        where: { id: conversationId, user_id: userId }
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      const messages = await Message.findAll({
        where: { conversation_id: conversationId },
        order: [['created_at', 'ASC']]
      });

      res.json({
        success: true,
        data: { messages }
      });
    } catch (error) {
      console.error('Get messages error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch messages',
        error: error.message
      });
    }
  }

  sendMessage = async (req, res) => {
    try {
      const { conversationId, content } = req.body;
      const userId = req.userId;

      const conversation = await Conversation.findOne({
        where: { id: conversationId, user_id: userId },
        include: [{ model: User, as: 'user' }]
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      const userMessage = await Message.create({
        conversation_id: conversationId,
        sender: 'user',
        content
      });

      const history = await Message.findAll({
        where: { conversation_id: conversationId },
        order: [['created_at', 'ASC']],
        limit: 20
      });

      const miningData = await csvService.getRecentConditions(5);

      const aiResponse = await aiService.generateResponse(
        content,
        conversation.user.role,
        history,
        miningData
      );

      const aiMessage = await Message.create({
        conversation_id: conversationId,
        sender: 'ai',
        content: aiResponse
      });

      await conversation.update({ updated_at: new Date() });

      res.json({
        success: true,
        data: {
          userMessage,
          aiMessage
        }
      });
    } catch (error) {
      console.error('Send message error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to send message',
        error: error.message
      });
    }
  }

  deleteConversation = async (req, res) => {
    try {
      const { conversationId } = req.params;
      const userId = req.userId;

      const conversation = await Conversation.findOne({
        where: { id: conversationId, user_id: userId }
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }

      await Message.destroy({ where: { conversation_id: conversationId } });
      await conversation.destroy();

      res.json({
        success: true,
        message: 'Conversation deleted successfully'
      });
    } catch (error) {
      console.error('Delete conversation error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete conversation',
        error: error.message
      });
    }
  }
}

module.exports = new ChatController();
