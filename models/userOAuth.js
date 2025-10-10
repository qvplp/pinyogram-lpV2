const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const UserOAuth = sequelize.define('UserOAuth', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id'
    },
    provider: {
      type: DataTypes.ENUM('google', 'line'),
      allowNull: false
    },
    providerUserId: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'provider_user_id'
    },
    providerEmail: {
      type: DataTypes.STRING(255),
      field: 'provider_email',
      validate: {
        isEmail: true
      }
    },
    accessToken: {
      type: DataTypes.TEXT,
      field: 'access_token'
    },
    refreshToken: {
      type: DataTypes.TEXT,
      field: 'refresh_token'
    },
    linkedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'linked_at'
    }
  }, {
    tableName: 'user_oauth',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['provider', 'provider_user_id']
      },
      {
        name: 'idx_user_oauth_user_id',
        fields: ['user_id']
      }
    ]
  });

  UserOAuth.associate = (models) => {
    UserOAuth.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return UserOAuth;
};
