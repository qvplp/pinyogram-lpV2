const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const AdminLog = sequelize.define('AdminLog', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    adminUserId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'admin_user_id'
    },
    action: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    targetType: {
      type: DataTypes.STRING(50),
      field: 'target_type'
    },
    targetId: {
      type: DataTypes.UUID,
      field: 'target_id'
    },
    details: {
      type: DataTypes.JSON
    },
    ipAddress: {
      type: DataTypes.STRING(45),
      field: 'ip_address'
    }
  }, {
    tableName: 'admin_logs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
      {
        name: 'idx_admin_logs_admin',
        fields: ['admin_user_id']
      },
      {
        name: 'idx_admin_logs_action',
        fields: ['action']
      },
      {
        name: 'idx_admin_logs_created',
        fields: ['created_at']
      }
    ]
  });

  AdminLog.associate = (models) => {
    AdminLog.belongsTo(models.User, { foreignKey: 'admin_user_id', as: 'admin' });
  };

  return AdminLog;
};
