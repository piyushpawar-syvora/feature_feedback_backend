module.exports = (sequelize, DataTypes) => {
  const Vote = sequelize.define('Vote', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      }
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
    tableName: 'votes',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'post_id']
      },
      {
        fields: ['post_id']
      },
      {
        fields: ['user_id']
      }
    ]
  });

  Vote.associate = function(models) {
    Vote.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });

    Vote.belongsTo(models.FeedbackPost, {
      foreignKey: 'postId',
      as: 'post'
    });
  };

  return Vote;
};
