const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ViewHistory = sequelize.define('ViewHistory', {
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
    photoId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'photo_id'
    },
    viewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      field: 'view_count'
    },
    lastViewedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'last_viewed_at'
    }
  }, {
    tableName: 'view_history',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'photo_id']
      },
      {
        name: 'idx_view_history_user',
        fields: ['user_id']
      },
      {
        name: 'idx_view_history_photo',
        fields: ['photo_id']
      }
    ]
  });

  ViewHistory.associate = (models) => {
    ViewHistory.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    ViewHistory.belongsTo(models.Photo, { foreignKey: 'photo_id', as: 'photo' });
  };

  return ViewHistory;
};
