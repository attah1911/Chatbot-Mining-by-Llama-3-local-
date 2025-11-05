require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { sequelize, testConnection } = require('./config/database');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const aiService = require('./services/aiService');
const csvService = require('./services/csvService');
const { Message, Conversation, User } = require('./models');

const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

app.get('/health', async (req, res) => {
  const aiHealth = await aiService.checkHealth();
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      database: sequelize.authenticate() ? 'connected' : 'disconnected',
      ai: aiHealth.status
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/analytics', analyticsRoutes);

io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);

  socket.on('join', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`User ${userId} joined their room`);
  });

  socket.on('send_message', async (data) => {
    try {
      const { conversationId, content, userId, userRole } = data;

      const conversation = await Conversation.findOne({
        where: { id: conversationId, user_id: userId }
      });

      if (!conversation) {
        socket.emit('error', { message: 'Conversation not found' });
        return;
      }

      const userMessage = await Message.create({
        conversation_id: conversationId,
        sender: 'user',
        content
      });

      io.to(`user_${userId}`).emit('receive_message', {
        message: userMessage,
        type: 'user'
      });

      const history = await Message.findAll({
        where: { conversation_id: conversationId },
        order: [['created_at', 'ASC']],
        limit: 20
      });

      const miningData = await csvService.getRecentConditions(5);

      io.to(`user_${userId}`).emit('ai_typing', { isTyping: true });

      const aiResponse = await aiService.generateResponse(
        content,
        userRole,
        history,
        miningData
      );

      const aiMessage = await Message.create({
        conversation_id: conversationId,
        sender: 'ai',
        content: aiResponse
      });

      io.to(`user_${userId}`).emit('ai_typing', { isTyping: false });
      io.to(`user_${userId}`).emit('receive_message', {
        message: aiMessage,
        type: 'ai'
      });

      await conversation.update({ updated_at: new Date() });

    } catch (error) {
      console.error('Socket message error:', error);
      socket.emit('error', { 
        message: 'Failed to process message',
        error: error.message 
      });
      io.to(`user_${data.userId}`).emit('ai_typing', { isTyping: false });
    }
  });

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await testConnection();
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    console.log('✅ Database models synchronized');

    server.listen(PORT, () => {
      console.log('');
      console.log('═══════════════════════════════════════');
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🌐 API: http://localhost:${PORT}`);
      console.log(`🔌 Socket.IO ready for connections`);
      console.log('═══════════════════════════════════════');
      console.log('');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing server...');
  server.close(() => {
    console.log('Server closed');
    sequelize.close();
    process.exit(0);
  });
});

startServer();

module.exports = { app, server, io };
