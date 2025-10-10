const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ActivityLog = sequelize.define('ActivityLog', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'user_id'
    },
    actionType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'action_type'
    },
    targetType: {
      type: DataTypes.STRING(50),
      field: 'target_type'
    },
    targetId: {
      type: DataTypes.UUID,
      field: 'target_id'
    },
    ipAddress: {
      type: DataTypes.STRING(45),
      field: 'ip_address'
    },
    userAgent: {
      type: DataTypes.TEXT,
      field: 'user_agent'
    }
  }, {
    tableName: 'activity_logs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
      {
        name: 'idx_activity_logs_user',
        fields: ['user_id']
      },
      {
        name: 'idx_activity_logs_action',
        fields: ['action_type']
      },
      {
        name: 'idx_activity_logs_created',
        fields: ['created_at']
      }
    ]
  });

  ActivityLog.associate = (models) => {
    ActivityLog.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return ActivityLog;
};
