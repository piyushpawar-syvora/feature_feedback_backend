module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    walletAddress: {
      type: DataTypes.STRING(42),
      allowNull: false,
      unique: true,
      field: 'wallet_address',
    },
    username: {
      type: DataTypes.STRING(50),
      unique: true,
    },
    role: {
      type: DataTypes.ENUM('user', 'admin'),
      defaultValue: 'user'
    },
  }, {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  });

  User.associate = function(models) {
    User.hasMany(models.FeedbackPost, {
      foreignKey: 'authorId',
      as: 'posts'
    });

    User.hasMany(models.Vote, {
      foreignKey: 'userId',
      as: 'votes'
    });

    User.hasMany(models.Comment, {
      foreignKey: 'authorId',
      as: 'comments'
    });


    User.hasMany(models.UserSession, {
      foreignKey: 'userId',
      as: 'sessions'
    });

  };


  return User;
};