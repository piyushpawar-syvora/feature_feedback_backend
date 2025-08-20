module.exports = (sequelize, DataTypes) => {
  const Attachment = sequelize.define('Attachment', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    originalName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'original_name'
    },
    fileName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'file_name'
    },
    mimeType: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'mime_type'
    },
    size: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    publicId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      field: 'public_id'
    },
    cloudinaryLink: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'cloudinary_link'
    },
    postId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'post_id',
      references: {
        model: 'feedback_posts',
        key: 'id'
      }
    }
  }, {
    tableName: 'attachments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { fields: ['post_id'] },
      { fields: ['public_id'] }
    ]
  });

  Attachment.associate = function(models) {
    Attachment.belongsTo(models.FeedbackPost, {
      foreignKey: 'postId',
      as: 'post'
    });
  };

  return Attachment;
};
