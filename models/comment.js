module.exports = (sequelize, DataTypes) => {
  const Comment = sequelize.define('Comment', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    postId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'post_id',
      references: {
        model: 'feedback_posts',
        key: 'id'
      }
    },
    authorId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'author_id',
      references: {
        model: 'users',
        key: 'id'
      }
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        len: [1, 1000],
        notEmpty: true
      }
    },
    isAdminResponse: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_admin_response'
    }
  }, {
    tableName: 'comments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['post_id']
      },
      {
        fields: ['author_id']
      },
      {
        fields: ['created_at']
      }
    ]
  });

  Comment.associate = function(models) {
    Comment.belongsTo(models.FeedbackPost, {
      foreignKey: 'postId',
      as: 'post'
    });

    Comment.belongsTo(models.User, {
      foreignKey: 'authorId',
      as: 'author'
    });
  };

  return Comment;
};