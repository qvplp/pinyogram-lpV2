const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PhotoTag = sequelize.define('PhotoTag', {
    photoId: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      field: 'photo_id'
    },
    tagId: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      field: 'tag_id'
    }
  }, {
    tableName: 'photo_tags',
    timestamps: false,
    indexes: [
      {
        name: 'idx_photo_tags_photo',
        fields: ['photo_id']
      },
      {
        name: 'idx_photo_tags_tag',
        fields: ['tag_id']
      }
    ]
  });

  PhotoTag.associate = (models) => {
    PhotoTag.belongsTo(models.Photo, { foreignKey: 'photo_id', as: 'photo' });
    PhotoTag.belongsTo(models.Tag, { foreignKey: 'tag_id', as: 'tag' });
  };

  return PhotoTag;
};
