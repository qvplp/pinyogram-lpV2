const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Comment = sequelize.define('Comment', {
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
    },
    commentText: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'comment_text'
    },
    isVisible: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_visible'
    }
  }, {
    tableName: 'comments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        name: 'idx_comments_photo',
        fields: ['photo_id']
      },
      {
        name: 'idx_comments_user',
        fields: ['user_id']
      }
    ]
  });

  Comment.associate = (models) => {
    Comment.belongsTo(models.Photo, { foreignKey: 'photo_id', as: 'photo' });
    Comment.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    Comment.hasMany(models.CommentHistory, { foreignKey: 'comment_id', as: 'history' });
  };

  return Comment;
};
