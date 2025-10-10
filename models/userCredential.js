const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const UserCredential = sequelize.define('UserCredential', {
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
    loginId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      field: 'login_id'
    },
    passwordHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'password_hash'
    },
    lastPasswordChange: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'last_password_change'
    },
    passwordResetToken: {
      type: DataTypes.STRING(255),
      field: 'password_reset_token'
    },
    passwordResetExpires: {
      type: DataTypes.DATE,
      field: 'password_reset_expires'
    },
    failedLoginAttempts: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'failed_login_attempts'
    },
    lockedUntil: {
      type: DataTypes.DATE,
      field: 'locked_until'
    }
  }, {
    tableName: 'user_credentials',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  UserCredential.associate = (models) => {
    UserCredential.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return UserCredential;
};
