const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ModelStat = sequelize.define('ModelStat', {
    modelPageId: {
      type: DataTypes.UUID,
      primaryKey: true,
      field: 'model_page_id'
    },
    totalPhotos: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'total_photos'
    },
    publicPhotos: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'public_photos'
    },
    hiddenPhotos: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'hidden_photos'
    },
    totalLikes: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'total_likes'
    },
    totalViews: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'total_views'
    },
    totalComments: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'total_comments'
    },
    lastPhotoAt: {
      type: DataTypes.DATE,
      field: 'last_photo_at'
    }
  }, {
    tableName: 'model_stats',
    timestamps: true,
    createdAt: false,
    updatedAt: 'updated_at'
  });

  ModelStat.associate = (models) => {
    ModelStat.belongsTo(models.ModelPage, { foreignKey: 'model_page_id', as: 'modelPage' });
  };

  return ModelStat;
};
