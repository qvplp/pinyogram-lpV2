const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Like = sequelize.define('Like', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    photoId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'photo_id'
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id'
    }
  }, {
    tableName: 'likes',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
      {
        unique: true,
        fields: ['photo_id', 'user_id']
      },
      {
        name: 'idx_likes_photo',
        fields: ['photo_id']
      },
      {
        name: 'idx_likes_user',
        fields: ['user_id']
      },
      {
        name: 'idx_likes_created',
        fields: ['created_at']
      }
    ]
  });

  Like.associate = (models) => {
    Like.belongsTo(models.Photo, { foreignKey: 'photo_id', as: 'photo' });
    Like.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return Like;
};
