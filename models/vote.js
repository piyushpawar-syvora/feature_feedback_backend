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
      references: {
        model: 'users',
        key: 'id'
      }
    },
    postId: {
      type: DataTypes.UUID,
      allowNull: false,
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
        fields: ['userId', 'postId']
      },
      { fields: ['postId'] },
      { fields: ['userId'] }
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
