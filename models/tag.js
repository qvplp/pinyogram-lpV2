const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Tag = sequelize.define('Tag', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    tagName: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      field: 'tag_name'
    },
    tagType: {
      type: DataTypes.STRING(30),
      field: 'tag_type'
    },
    usageCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'usage_count'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active'
    }
  }, {
    tableName: 'tags',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        name: 'idx_tags_name',
        fields: ['tag_name']
      },
      {
        name: 'idx_tags_active',
        fields: ['is_active']
      }
    ]
  });

  Tag.associate = (models) => {
    Tag.hasMany(models.PhotoTag, { foreignKey: 'tag_id', as: 'photoTags' });
  };

  return Tag;
};
