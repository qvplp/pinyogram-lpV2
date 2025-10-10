const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ModelPage = sequelize.define('ModelPage', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      field: 'user_id'
    },
    modelNumber: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
      field: 'model_number'
    },
    displayName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'display_name'
    },
    realName: {
      type: DataTypes.STRING(100),
      field: 'real_name'
    },
    dateOfBirth: {
      type: DataTypes.DATEONLY,
      field: 'date_of_birth'
    },
    height: {
      type: DataTypes.INTEGER
    },
    measurements: {
      type: DataTypes.STRING(50)
    },
    profileText: {
      type: DataTypes.TEXT,
      field: 'profile_text'
    },
    profileImageUrl: {
      type: DataTypes.TEXT,
      field: 'profile_image_url'
    },
    isPublic: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_public'
    },
    instagramUrl: {
      type: DataTypes.STRING(255),
      field: 'instagram_url'
    },
    twitterUrl: {
      type: DataTypes.STRING(255),
      field: 'twitter_url'
    },
    tiktokUrl: {
      type: DataTypes.STRING(255),
      field: 'tiktok_url'
    },
    totalLikes: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'total_likes'
    },
    totalPhotos: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'total_photos'
    }
  }, {
    tableName: 'model_pages',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        name: 'idx_model_pages_model_number',
        fields: ['model_number']
      },
      {
        name: 'idx_model_pages_is_public',
        fields: ['is_public']
      }
    ]
  });

  ModelPage.associate = (models) => {
    ModelPage.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    ModelPage.hasMany(models.Photo, { foreignKey: 'model_page_id', as: 'photos' });
    ModelPage.hasOne(models.ModelStat, { foreignKey: 'model_page_id', as: 'stats' });
  };

  return ModelPage;
};
