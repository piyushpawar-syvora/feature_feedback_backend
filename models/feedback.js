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
     attachments:{
        type: DataTypes.STRING,
        allowNull:true
     },
     status: {
      type: DataTypes.ENUM('under_review', 'planned', 'in_progress', 'complete', 'rejected'),
      defaultValue: 'under_review'
     }
    },{
    tableName: 'feedback_posts',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    // indexes: [
    //   {
    //     fields: ['author_id']
    //   },
    //   {
    //     fields: ['status']
    //   },
    //   {
    //     fields: ['created_at']
    //   },
    //   {
    //     fields: ['status', 'created_at']
    //   },
    //   {
    //     fields: ['is_featured']
    //   }
    // ]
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
}
    return FeedbackPost;
}