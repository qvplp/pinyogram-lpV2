const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const TrashPhoto = sequelize.define('TrashPhoto', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    originalPhotoId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'original_photo_id'
    },
    photoData: {
      type: DataTypes.JSON,
      allowNull: false,
      field: 'photo_data'
    },
    deletedBy: {
      type: DataTypes.UUID,
      field: 'deleted_by'
    },
    deletedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'deleted_at'
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'expires_at'
    }
  }, {
    tableName: 'trash_photos',
    timestamps: false,
    indexes: [
      {
        name: 'idx_trash_expires',
        fields: ['expires_at']
      }
    ]
  });

  TrashPhoto.associate = (models) => {
    TrashPhoto.belongsTo(models.User, { foreignKey: 'deleted_by', as: 'deletedByUser' });
  };

  return TrashPhoto;
};
