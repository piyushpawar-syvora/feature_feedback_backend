const db = require('../models');
const { FeedbackPost, Comment, User, Attachment } = db;

exports.getFeedback = async (req, res) => {
    const feedbacks = await FeedbackPost.findAll();
    try{
    res.status(200).json({
        success: true,
        data: {
            feedbacks
        }
    });
    }catch(error){
     res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch feedback post'
        }
    })
    }
};

exports.addFeedback = async (req,res) => {
    const { title, description, attachments } = req.body;
    console.log(req.body)
    try {
      const feedback = await FeedbackPost.create(
        { 
            title, 
            description, 
            ...(attachments && { attachments })
        });
      res.status(201).json({
        success: true,
        data: feedback,

      });
    } catch (err) {
        res.status(400).json({
         success: false,
         error:{
            code: "VALIDATION_ERROR",
            details: {
            title: ["Title is required"],
            description: ["Description must be at least 20 characters"]
            }
         }
     
       });
    }
}

exports.addUser = async (req, res) => {
    const { walletAddress,username , role } = req.body;
    try {
      const user = await User.create({ walletAddress,username, role });
      console.log(user);
      res.status(201).json({
        success: true,
        data: user,

      });
    } catch (err) {
        console.log(err)
        res.status(400).json({
         success: false,
         error:{
            code: "VALIDATION_ERROR",
            details: {
            title: ["Title is required"],
            description: ["Description must be at least 20 characters"]
            }
        }
       });
    }
};

exports.getUser = async (req, res) => {
    const users = await User.findAll();
    try{
    res.status(200).json({
        success: true,
        data: {
            users
        }
    });
    }catch(error){
     res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch users'
        }
    })
    }
};

exports.deleteFeedback = async (req, res) => {
    const { id } = req.params;
    try {
        const deletedCount = await FeedbackPost.destroy({where: { id }});
        if (deletedCount === 0) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'NOT_FOUND',
                    message: 'Feedback post not found'
                }
            });
        }
        res.status(200).json({
            success: true,
            data: {
                message: 'Feedback post deleted successfully'
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Failed to delete feedback post'
            }
        });
    }
};

exports.deleteUser = async (req, res) => {
    const { id } = req.params;
    try {
        const deletedCount = await User.destroy({where: { id }});
        if (deletedCount === 0) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'NOT_FOUND',
                    message: 'User not found'
                }
            });
        }

        res.status(200).json({
            success: true,
            data: {
                message: 'User deleted successfully'
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Failed to delete user'
            }
        });
    }
};

exports.updateFeedback = async (req, res) => {
    const { id } = req.params;
    const { title, description, attachments } = req.body;
    try {
        const feedback = await FeedbackPost.findByPk(id);
        if (!feedback) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'NOT_FOUND',
                    message: 'Feedback post not found'
                }
            });
        }
        await feedback.update({
            ...(title && { title }),
            ...(description && { description }),
            ...(attachments && { attachments })
        });

        res.status(200).json({
            success: true,
            data: feedback
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Failed to update feedback post'
            }
        });
    }
};

exports.getAllFeedback = async (req, res) => {
  try {
    const posts = await FeedbackPost.findAll();

    res.status(200).json({
      success: true,
      data: { posts }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch feedback posts' }
    });
  }
};


exports.getFeedbackById = async (req, res) => {
  const { postId } = req.params;
  try {
    const post = await FeedbackPost.findByPk(postId, {
      include: [{ model: Comment }, { model: Attachment }]
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        error: { code: 'POST_NOT_FOUND', message: 'Feedback post not found' }
      });
    }

    res.status(200).json({
      success: true,
      data: post
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch feedback post' }
    });
  }
};

exports.createFeedback = async (req, res) => {
  const { title, description, attachments } = req.body;
  try {
    const post = await FeedbackPost.create({ title, description, status: 'under_review' });

    // If attachments exist (simple array of objects)
    if (attachments?.length) {
      const createdAttachments = await Attachment.bulkCreate(
        attachments.map(att => ({ ...att, feedbackPostId: post.id }))
      );
      post.dataValues.attachments = createdAttachments;
    }

    res.status(201).json({ success: true, data: post });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid feedback data',
        details: {
          title: ['Title is required'],
          description: ['Description must be at least 20 characters']
        }
      }
    });
  }
};

exports.updateFeedback = async (req, res) => {
  const { postId } = req.params;
  const { title, description, status } = req.body;
  try {
    const post = await FeedbackPost.findByPk(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        error: { code: 'POST_NOT_FOUND', message: 'Feedback post not found' }
      });
    }

    await post.update({ ...(title && { title }), ...(description && { description }), ...(status && { status }) });

    res.status(200).json({ success: true, data: post });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to update feedback post' }
    });
  }
};

exports.deleteFeedback = async (req, res) => {
  const { postId } = req.params;
  try {
    const deleted = await FeedbackPost.destroy({ where: { id: postId } });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: { code: 'POST_NOT_FOUND', message: 'Feedback post not found' }
      });
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to delete feedback post' }
    });
  }
};

exports.toggleVote = async (req, res) => {
  const { postId } = req.params;
  try {
    const post = await FeedbackPost.findByPk(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        error: { code: 'POST_NOT_FOUND', message: 'Feedback post not found' }
      });
    }

    // Placeholder toggle logic
    post.votesCount = (post.votesCount || 0) + 1;
    await post.save();

    res.status(200).json({ success: true, data: { voted: true, voteCount: post.votesCount } });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to toggle vote' }
    });
  }
};

exports.getComments = async (req, res) => {
  const { postId } = req.params;
  try {
    const comments = await Comment.findAll({ where: { feedbackPostId: postId } });
    res.status(200).json({ success: true, data: { comments } });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch comments' }
    });
  }
};

exports.addComment = async (req, res) => {
  const { postId } = req.params;
  const { content } = req.body;
  try {
    const comment = await Comment.create({ content, feedbackPostId: postId });
    res.status(201).json({ success: true, data: comment });
  } catch (error) {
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

exports.getAttachment = async (req, res) => {
  const { attachmentId } = req.params;
  try {
    const attachment = await Attachment.findByPk(attachmentId);
    if (!attachment) {
      return res.status(404).json({
        success: false,
        error: { code: 'ATTACHMENT_NOT_FOUND', message: 'Attachment not found' }
      });
    }
    res.setHeader('Content-Type', attachment.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${attachment.originalName}"`);
    res.sendFile(attachment.filePath);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get attachment' }
    });
  }
};

