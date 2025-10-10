const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const CommentHistory = sequelize.define('CommentHistory', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    commentId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'comment_id'
    },
    previousText: {
      type: DataTypes.TEXT,
      field: 'previous_text'
    },
    newText: {
      type: DataTypes.TEXT,
      field: 'new_text'
    },
    changedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'changed_at'
    },
    diffData: {
      type: DataTypes.JSON,
      field: 'diff_data'
    }
  }, {
    tableName: 'comment_history',
    timestamps: false,
    indexes: [
      {
        name: 'idx_comment_history_comment',
        fields: ['comment_id']
      }
    ]
  });

  CommentHistory.associate = (models) => {
    CommentHistory.belongsTo(models.Comment, { foreignKey: 'comment_id', as: 'comment' });
  };

  return CommentHistory;
};
