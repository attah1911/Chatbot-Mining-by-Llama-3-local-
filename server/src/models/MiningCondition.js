const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MiningCondition = sequelize.define('MiningCondition', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  location: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  equipment_status: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  weather_condition: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  production_rate: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  safety_incidents: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  recommendations: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  date_recorded: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'mining_conditions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = MiningCondition;
