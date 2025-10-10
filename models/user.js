const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userType: {
      type: DataTypes.ENUM('general', 'model', 'admin'),
      allowNull: false,
      field: 'user_type'
    },
    displayName: {
      type: DataTypes.STRING(100),
      field: 'display_name'
    },
    email: {
      type: DataTypes.STRING(255),
      validate: {
        isEmail: true
      }
    },
    avatarUrl: {
      type: DataTypes.TEXT,
      field: 'avatar_url'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active'
    }
  }, {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  User.associate = (models) => {
    User.hasMany(models.UserOAuth, { foreignKey: 'user_id', as: 'oauthProfiles' });
    User.hasOne(models.UserCredential, { foreignKey: 'user_id', as: 'credentials' });
    User.hasOne(models.ModelPage, { foreignKey: 'user_id', as: 'modelPage' });
    User.hasMany(models.Photo, { foreignKey: 'uploader_user_id', as: 'uploadedPhotos' });
    User.hasMany(models.Photo, { foreignKey: 'hidden_by', as: 'hiddenPhotos' });
    User.hasMany(models.Like, { foreignKey: 'user_id', as: 'likes' });
    User.hasMany(models.Comment, { foreignKey: 'user_id', as: 'comments' });
    User.hasMany(models.Session, { foreignKey: 'user_id', as: 'sessions' });
    User.hasMany(models.ViewHistory, { foreignKey: 'user_id', as: 'viewHistory' });
    User.hasMany(models.ActivityLog, { foreignKey: 'user_id', as: 'activityLogs' });
    User.hasMany(models.AdminLog, { foreignKey: 'admin_user_id', as: 'adminLogs' });
  };

  return User;
};
