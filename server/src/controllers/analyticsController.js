const { Message, Conversation, User, MiningCondition } = require('../models');
const { Op } = require('sequelize');
const csvService = require('../services/csvService');

class AnalyticsController {
  getDashboardStats = async (req, res) => {
    try {
      const userId = req.userId;

      const totalConversations = await Conversation.count({
        where: { user_id: userId }
      });

      const totalMessages = await Message.count({
        include: [{
          model: Conversation,
          as: 'conversation',
          where: { user_id: userId },
          attributes: []
        }]
      });

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const messagesToday = await Message.count({
        where: {
          created_at: {
            [Op.gte]: today
          }
        },
        include: [{
          model: Conversation,
          as: 'conversation',
          where: { user_id: userId },
          attributes: []
        }]
      });

      const recentMessages = await Message.findAll({
        include: [{
          model: Conversation,
          as: 'conversation',
          where: { user_id: userId },
          attributes: ['id', 'title']
        }],
        order: [['created_at', 'DESC']],
        limit: 10
      });

      res.json({
        success: true,
        data: {
          totalConversations,
          totalMessages,
          messagesToday,
          recentMessages
        }
      });
    } catch (error) {
      console.error('Get dashboard stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch dashboard stats',
        error: error.message
      });
    }
  }

  getMiningStats = async (req, res) => {
    try {
      const summaryStats = await csvService.getSummaryStats();
      const recentConditions = await csvService.getRecentConditions(20);
      const totalRecords = await MiningCondition.count();

      const safetyStats = await MiningCondition.findAll({
        attributes: [
          [MiningCondition.sequelize.fn('SUM', MiningCondition.sequelize.col('safety_incidents')), 'total_incidents'],
          [MiningCondition.sequelize.fn('COUNT', MiningCondition.sequelize.col('id')), 'total_records']
        ],
        raw: true
      });

      res.json({
        success: true,
        data: {
          summaryStats,
          recentConditions,
          totalRecords,
          safetyStats: safetyStats[0] || {}
        }
      });
    } catch (error) {
      console.error('Get mining stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch mining stats',
        error: error.message
      });
    }
  }

  getMessageAnalytics = async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      const userId = req.userId;

      const whereClause = {
        created_at: {}
      };

      if (startDate) {
        whereClause.created_at[Op.gte] = new Date(startDate);
      }

      if (endDate) {
        whereClause.created_at[Op.lte] = new Date(endDate);
      }

      const messages = await Message.findAll({
        where: whereClause,
        include: [{
          model: Conversation,
          as: 'conversation',
          where: { user_id: userId },
          attributes: []
        }],
        attributes: [
          [Message.sequelize.fn('DATE', Message.sequelize.col('messages.created_at')), 'date'],
          [Message.sequelize.fn('COUNT', Message.sequelize.col('messages.id')), 'count'],
          'sender'
        ],
        group: [
          Message.sequelize.fn('DATE', Message.sequelize.col('messages.created_at')),
          'sender'
        ],
        order: [[Message.sequelize.fn('DATE', Message.sequelize.col('messages.created_at')), 'ASC']],
        raw: true
      });

      res.json({
        success: true,
        data: { analytics: messages }
      });
    } catch (error) {
      console.error('Get message analytics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch message analytics',
        error: error.message
      });
    }
  }

  getProductionTrends = async (req, res) => {
    try {
      const { location } = req.query;

      let whereClause = {};
      if (location) {
        whereClause.location = location;
      }

      const trends = await MiningCondition.findAll({
        where: whereClause,
        attributes: [
          'location',
          'production_rate',
          'date_recorded',
          'weather_condition'
        ],
        order: [['date_recorded', 'DESC']],
        limit: 50
      });

      res.json({
        success: true,
        data: { trends }
      });
    } catch (error) {
      console.error('Get production trends error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch production trends',
        error: error.message
      });
    }
  }
}

module.exports = new AnalyticsController();
