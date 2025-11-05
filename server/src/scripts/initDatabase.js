require('dotenv').config();
const { sequelize, testConnection } = require('../config/database');
const { User, Conversation, Message, MiningCondition } = require('../models');

async function initDatabase() {
  try {
    console.log('🔄 Initializing database...\n');

    // Test connection
    await testConnection();

    // Sync all models (force: true will drop existing tables)
    console.log('🔄 Syncing database models...');
    await sequelize.sync({ force: true });
    console.log('✅ Database models synchronized\n');

    // Create default users
    console.log('🔄 Creating default users...');
    
    const minePlanner = await User.create({
      username: 'mine_planner',
      password_hash: 'password123', // Will be hashed automatically
      role: 'mine_planner',
      full_name: 'Mine Planner User'
    });
    console.log('✅ Created mine_planner user');

    const shippingPlanner = await User.create({
      username: 'shipping_planner',
      password_hash: 'password123', // Will be hashed automatically
      role: 'shipping_planner',
      full_name: 'Shipping Planner User'
    });
    console.log('✅ Created shipping_planner user\n');

    // Create sample conversations
    console.log('🔄 Creating sample conversations...');
    
    const conversation1 = await Conversation.create({
      user_id: minePlanner.id,
      title: 'Equipment Status Discussion'
    });

    const conversation2 = await Conversation.create({
      user_id: shippingPlanner.id,
      title: 'Logistics Planning'
    });
    console.log('✅ Created sample conversations\n');

    // Create sample messages
    console.log('🔄 Creating sample messages...');
    
    await Message.create({
      conversation_id: conversation1.id,
      sender: 'user',
      content: 'What is the current status of equipment in Pit A?'
    });

    await Message.create({
      conversation_id: conversation1.id,
      sender: 'ai',
      content: 'Based on the latest data, equipment in Pit A is operational. All systems are functioning normally with no reported issues.'
    });

    await Message.create({
      conversation_id: conversation2.id,
      sender: 'user',
      content: 'How can we optimize the hauling routes?'
    });

    await Message.create({
      conversation_id: conversation2.id,
      sender: 'ai',
      content: 'To optimize hauling routes, consider analyzing traffic patterns, weather conditions, and road quality. I recommend prioritizing routes with better conditions and implementing a dynamic routing system.'
    });
    
    console.log('✅ Created sample messages\n');

    console.log('═══════════════════════════════════════');
    console.log('✅ Database initialization completed!');
    console.log('═══════════════════════════════════════');
    console.log('\nDefault Login Credentials:');
    console.log('┌─────────────────────────────────────┐');
    console.log('│ Mine Planner:                       │');
    console.log('│   Username: mine_planner            │');
    console.log('│   Password: password123             │');
    console.log('├─────────────────────────────────────┤');
    console.log('│ Shipping Planner:                   │');
    console.log('│   Username: shipping_planner        │');
    console.log('│   Password: password123             │');
    console.log('└─────────────────────────────────────┘\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

initDatabase();

