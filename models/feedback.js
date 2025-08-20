module.exports = (sequelize,DataTypes) =>{
    const FeedbackPost = sequelize.define('FeedbackPost', {
     id : {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
     title: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        len: [10, 100],
        notEmpty: true
      }
    },
     description: {
      type: DataTypes.STRING(5000),
      allowNull: false,
      validate: {
        len: [20, 5000],
        notEmpty: true
      }
    },
     status: {
      type: DataTypes.ENUM('under_review', 'planned', 'in_progress', 'complete', 'rejected'),
      defaultValue: 'under_review'
     },
     authorId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'author_id',
      references: {
        model: 'users',
        key: 'id'
      }
    }
    },{
    tableName: 'feedback_posts',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  });

    FeedbackPost.associate = function(models){ 
    FeedbackPost.belongsTo(models.User, {
      foreignKey: 'authorId',
      as: 'author'
    });

    FeedbackPost.hasMany(models.Vote, {
      foreignKey: 'postId',
      as: 'votes'
    });

    FeedbackPost.hasMany(models.Comment, {
      foreignKey: 'postId',
      as: 'comments'
    });

    FeedbackPost.hasMany(models.Attachment, {
      foreignKey: 'postId',
      as: 'attachments'
    });
}
    return FeedbackPost;
}