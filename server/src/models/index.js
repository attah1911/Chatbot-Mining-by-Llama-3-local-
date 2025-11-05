const User = require('./User');
const Conversation = require('./Conversation');
const Message = require('./Message');
const MiningCondition = require('./MiningCondition');

// Define relationships
User.hasMany(Conversation, { foreignKey: 'user_id', as: 'conversations' });
Conversation.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Conversation.hasMany(Message, { foreignKey: 'conversation_id', as: 'messages' });
Message.belongsTo(Conversation, { foreignKey: 'conversation_id', as: 'conversation' });

module.exports = {
  User,
  Conversation,
  Message,
  MiningCondition
};

