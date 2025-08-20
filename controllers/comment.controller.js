const db = require('../models');
const {Comment} = db;
exports.getComments = async (req, res) => {
  const { postId } = req.params;
  try {
    const comments = await Comment.findAll({ 
      where: { postId },
      include: [
        { 
          model: db.User, 
          as: 'author',
          attributes: ['id', 'username', 'publicAddress', 'role']
        }
      ],
      order: [['created_at', 'ASC']]
    });
    res.status(200).json({ success: true, data: { comments } });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch comments' }
    });
  }
};

exports.addComment = async (req, res) => {
  const { postId } = req.params;
  const { content } = req.body;
  const authorId = req.user ? req.user.id : null;
  
  try {
    const post = await db.FeedbackPost.findByPk(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        error: { code: 'POST_NOT_FOUND', message: 'Feedback post not found' }
      });
    }

    const comment = await Comment.create({ 
      content, 
      postId, 
      authorId,
      isAdminResponse: req.user && req.user.role === 'admin'
    });
    
    const completeComment = await Comment.findByPk(comment.id, {
      include: [
        { 
          model: db.User, 
          as: 'author',
          attributes: ['id', 'username', 'publicAddress', 'role']
        }
      ]
    });
    
    res.status(201).json({ success: true, data: completeComment });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Comment content is required and must be between 1-1000 characters'
      }
    });
  }
};

exports.deleteComment = async (req, res) => {
  const { commentId } = req.params;
  try {
    const deleted = await Comment.destroy({ where: { id: commentId } });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: { code: 'COMMENT_NOT_FOUND', message: 'Comment not found' }
      });
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to delete comment' }
    });
  }
};