const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Photo = sequelize.define('Photo', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    modelPageId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'model_page_id'
    },
    uploaderUserId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'uploader_user_id'
    },
    filePath: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'file_path'
    },
    thumbnailPath: {
      type: DataTypes.TEXT,
      field: 'thumbnail_path'
    },
    mediumPath: {
      type: DataTypes.TEXT,
      field: 'medium_path'
    },
    originalFilename: {
      type: DataTypes.STRING(255),
      field: 'original_filename'
    },
    fileSize: {
      type: DataTypes.INTEGER,
      field: 'file_size'
    },
    mimeType: {
      type: DataTypes.STRING(100),
      field: 'mime_type'
    },
    width: {
      type: DataTypes.INTEGER
    },
    height: {
      type: DataTypes.INTEGER
    },
    photographerName: {
      type: DataTypes.STRING(100),
      field: 'photographer_name'
    },
    shootingDate: {
      type: DataTypes.DATEONLY,
      field: 'shooting_date'
    },
    location: {
      type: DataTypes.STRING(255)
    },
    description: {
      type: DataTypes.TEXT
    },
    cameraInfo: {
      type: DataTypes.JSON,
      field: 'camera_info'
    },
    isPublic: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_public'
    },
    isModelApproved: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_model_approved'
    },
    hiddenReason: {
      type: DataTypes.TEXT,
      field: 'hidden_reason'
    },
    hiddenAt: {
      type: DataTypes.DATE,
      field: 'hidden_at'
    },
    hiddenBy: {
      type: DataTypes.UUID,
      field: 'hidden_by'
    },
    viewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'view_count'
    }
  }, {
    tableName: 'photos',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: true,
    deletedAt: 'deleted_at',
    indexes: [
      {
        name: 'idx_photos_model_page',
        fields: ['model_page_id']
      },
      {
        name: 'idx_photos_uploader',
        fields: ['uploader_user_id']
      },
      {
        name: 'idx_photos_public',
        fields: ['is_public', 'is_model_approved']
      },
      {
        name: 'idx_photos_created',
        fields: ['created_at']
      }
    ]
  });

  Photo.associate = (models) => {
    Photo.belongsTo(models.ModelPage, { foreignKey: 'model_page_id', as: 'modelPage' });
    Photo.belongsTo(models.User, { foreignKey: 'uploader_user_id', as: 'uploader' });
    Photo.belongsTo(models.User, { foreignKey: 'hidden_by', as: 'hiddenByUser' });
    Photo.hasMany(models.PhotoTag, { foreignKey: 'photo_id', as: 'photoTags' });
    Photo.hasMany(models.Like, { foreignKey: 'photo_id', as: 'likes' });
    Photo.hasMany(models.Comment, { foreignKey: 'photo_id', as: 'comments' });
    Photo.hasMany(models.ViewHistory, { foreignKey: 'photo_id', as: 'views' });
  };

  return Photo;
};
