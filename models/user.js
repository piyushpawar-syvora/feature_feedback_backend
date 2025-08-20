module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    publicAddress: {
      type: DataTypes.STRING(42),
      allowNull: false,
      unique: true,
      field: 'public_address',
      validate: {
        is: /^0x[a-fA-F0-9]{40}$/ 
      }
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        len: [3, 50],
        is: /^[a-zA-Z0-9_]+$/ 
      }
    },
    role: {
      type: DataTypes.ENUM('user', 'admin'),
      defaultValue: 'user'
    },
    nonce: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: () => Math.floor(Math.random() * 1000000).toString()
    }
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
  };
  return User;
};