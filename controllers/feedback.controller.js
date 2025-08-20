const db = require('../models');
const { FeedbackPost, Comment, Attachment, Vote, User } = db;
const { uploadToCloudinary } = require('../middlewares/upload');
//const googleDriveService = require('../services/googleDrive.service');

// exports.addFeedback = async (req, res) => {
//   const { title, description } = req.body;
//   const files = req.files || [];

//   try {
//     if (!req.user) {
//       return res.status(401).json({
//         success: false,
//         error: {
//           code: "UNAUTHORIZED",
//           message: "Authentication required to create feedback"
//         }
//       });
//     }

//     const feedback = await FeedbackPost.create({
//       title,
//       description,
//       authorId: req.user.id
//     });

//     const uploadedAttachments = [];

//     for (const file of files) {
//       try {
//         const uploadResult = await cloudinaryService.uploadFile(file.buffer, file.originalname);

//         const attachment = await Attachment.create({
//           originalName: uploadResult.originalName,
//           fileName: uploadResult.publicId,
//           mimeType: file.mimetype,
//           size: file.size,
//           publicId: uploadResult.publicId,
//           cloudinaryLink: uploadResult.fileUrl,
//           postId: feedback.id
//         });

//         uploadedAttachments.push(attachment);
//       } catch (err) {
//         console.error('Error uploading file to Cloudinary:', err);
//       }
//     }

//     const completeFeedback = await FeedbackPost.findByPk(feedback.id, {
//       include: [{ model: Attachment, as: 'attachments' }]
//     });

//     res.status(201).json({
//       success: true,
//       data: completeFeedback
//     });

//   } catch (err) {
//     console.error('Error creating feedback:', err);

//     res.status(400).json({
//       success: false,
//       error: {
//         code: "VALIDATION_ERROR",
//         details: {
//           title: title ? [] : ["Title is required"],
//           description: description && description.length >= 20
//             ? []
//             : ["Description must be at least 20 characters"]
//         }
//       }
//     });
//   }
// };

const cloudinaryService = require('../services/cloudinary.service');

exports.addFeedback = async (req, res) => {
  const { title, description } = req.body;

  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Login required" }
      });
    }

    if (!title || !description || description.length < 20) {
      return res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          details: {
            title: title ? [] : ["Title is required"],
            description: description?.length >= 20 ? [] : ["Description must be at least 20 characters"]
          }
        }
      });
    }

    const feedback = await FeedbackPost.create({
      title,
      description,
      authorId: req.user.id
    });

    if (req.uploadedFiles && req.uploadedFiles.length > 0) {
      const attachments = await Promise.all(
        req.uploadedFiles.map(file =>
          Attachment.create({
            originalName: file.originalName,
            fileName: file.publicId,
            mimeType: file.mimeType,
            size: file.size,
            publicId: file.publicId,
            cloudinaryLink: file.fileUrl,
            postId: feedback.id
          })
        )
      );
      feedback.attachments = attachments;
    }

    res.status(201).json({ success: true, data: feedback });
  } catch (err) {
    console.error('Feedback Error:', err);
    res.status(500).json({
      success: false,
      error: { code: "SERVER_ERROR", message: "Something went wrong" }
    });
  }
};


// exports.addFeedback = async (req, res) => {
//   const { title, description } = req.body;
//   const files = req.files || [];

//   try {
//     if (!req.user) {
//       return res.status(401).json({
//         success: false,
//         error: { code: "UNAUTHORIZED", message: "Authentication required to create feedback" }
//       });
//     }

//     const feedback = await FeedbackPost.create({
//       title,
//       description,
//       authorId: req.user.id
//     });

//     const uploadedAttachments = [];

//     if (files.length > 0) {
//       for (const file of files) {
//         try {
//           const uploadResult = await cloudinaryService.uploadFile(file.buffer, file.originalname);

//           const attachment = await Attachment.create({
//             originalName: uploadResult.originalName,
//             fileName: uploadResult.publicId,
//             mimeType: file.mimetype,
//             size: file.size,
//             cloudinaryLink: uploadResult.fileUrl,
//             postId: feedback.id
//           });

//           uploadedAttachments.push(attachment);
//         } catch (uploadError) {
//           console.error('Error uploading file:', uploadError);
//         }
//       }
//     }

//     const completeFeedback = await FeedbackPost.findByPk(feedback.id, {
//       include: [{ model: Attachment, as: 'attachments' }]
//     });

//     res.status(201).json({
//       success: true,
//       data: completeFeedback
//     });

//   } catch (err) {
//     console.error('Error creating feedback:', err);
//     res.status(400).json({
//       success: false,
//       error: {
//         code: "VALIDATION_ERROR",
//         details: {
//           title: ["Title is required"],
//           description: ["Description must be at least 20 characters"]
//         }
//       }
//     });
//   }
// };

exports.getAllFeedback = async (req, res) => {
  try {
    const posts = await FeedbackPost.findAll({
      include: [
        { 
          model: User, 
          as: 'author',
          attributes: ['id', 'username', 'publicAddress', 'role']
        },
        { 
          model: Comment, 
          as: 'comments',
          include: [
            {
              model: User,
              as: 'author',
              attributes: ['id', 'username', 'publicAddress', 'role']
            }
          ]
        },
        { model: Attachment, as: 'attachments' },
        { model: Vote, as: 'votes' }
      ],
      order: [['created_at', 'DESC']]
    });

    // Add vote count to each post
    const postsWithVoteCounts = await Promise.all(posts.map(async (post) => {
      const voteCount = await Vote.count({ where: { postId: post.id } });
      return {
        ...post.toJSON(),
        voteCount
      };
    }));

    res.status(200).json({
      success: true,
      data: { posts: postsWithVoteCounts }
    });
  } catch (error) {
    console.error('Error fetching feedback posts:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch feedback posts' }
    });
  }
};
 
// exports.addFeedback = async (req, res) => {
//     const { title, description } = req.body;
//     const files = req.files || [];
    
//     try {
//       if (!req.user) {
//         return res.status(401).json({
//           success: false,
//           error: { code: "UNAUTHORIZED", message: "Authentication required to create feedback" }
//         });
//       }
//       console.log(req.body)
//     console.log(files)
//       const feedback = await FeedbackPost.create({
//         title,
//         description,
//         authorId: req.user.id
//       });

//       const uploadedAttachments = [];
//       if (files.length > 0) {
//         for (const file of files) {
//           try {
//             // Upload to Google Drive
//             const uploadResult = await googleDriveService.uploadFile(
//               file.buffer,
//               file.originalname,
//               file.mimetype
//             );

//             // Create public link
//             const publicLink = await googleDriveService.createPublicLink(uploadResult.fileId);

//             // Save attachment info to database
//             const attachment = await Attachment.create({
//               originalName: file.originalname,
//               fileName: uploadResult.fileName,
//               mimeType: uploadResult.mimeType,
//               size: parseInt(uploadResult.size),
//               googleDriveId: uploadResult.fileId,
//               googleDriveLink: publicLink,
//               googleDriveDownloadLink: uploadResult.webContentLink,
//               postId: feedback.id
//             });

//             uploadedAttachments.push(attachment);
//           } catch (uploadError) {
//             console.error('Error uploading file:', uploadError);
//             // Continue with other files even if one fails
//           }
//         }
//       }

//       // Fetch the complete feedback with attachments
//       const completeFeedback = await FeedbackPost.findByPk(feedback.id, {
//         include: [{ model: Attachment, as: 'attachments' }]
//       });

//       res.status(201).json({
//         success: true,
//         data: completeFeedback
//       });
//     } catch (err) {
//       console.error('Error creating feedback:', err);
//       res.status(400).json({
//         success: false,
//         error: {
//           code: "VALIDATION_ERROR",
//           details: {
//             title: ["Title is required"],
//             description: ["Description must be at least 20 characters"]
//           }
//         }
//       });
//     }
// }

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
        const deletedCount = await FeedbackPost.destroy({where: { id: postId }});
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

    // Return the Google Drive link instead of serving the file directly
    res.status(200).json({
      success: true,
      data: {
        id: attachment.id,
        originalName: attachment.originalName,
        fileName: attachment.fileName,
        mimeType: attachment.mimeType,
        size: attachment.size,
        downloadLink: attachment.googleDriveDownloadLink,
        viewLink: attachment.googleDriveLink,
        createdAt: attachment.createdAt
      }
    });
  } catch (error) {
    console.error('Error getting attachment:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get attachment' }
    });
  }
};

exports.addAttachments = async (req, res) => {
  const { postId } = req.params;
  const files = req.files || [];

  try {
    // Check if feedback post exists
    const feedback = await FeedbackPost.findByPk(postId);
    if (!feedback) {
      return res.status(404).json({
        success: false,
        error: { code: 'POST_NOT_FOUND', message: 'Feedback post not found' }
      });
    }

    if (files.length === 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'NO_FILES', message: 'No files provided' }
      });
    }

    const uploadedAttachments = [];
    for (const file of files) {
      try {
        // Upload to Google Drive
        const uploadResult = await googleDriveService.uploadFile(
          file.buffer,
          file.originalname,
          file.mimetype
        );

        // Create public link
        const publicLink = await googleDriveService.createPublicLink(uploadResult.fileId);

        // Save attachment info to database
        const attachment = await Attachment.create({
          originalName: file.originalname,
          fileName: uploadResult.fileName,
          mimeType: uploadResult.mimeType,
          size: parseInt(uploadResult.size),
          googleDriveId: uploadResult.fileId,
          googleDriveLink: publicLink,
          googleDriveDownloadLink: uploadResult.webContentLink,
          postId: postId
        });

        uploadedAttachments.push(attachment);
      } catch (uploadError) {
        console.error('Error uploading file:', uploadError);
        // Continue with other files even if one fails
      }
    }

    res.status(200).json({
      success: true,
      data: {
        message: `Successfully uploaded ${uploadedAttachments.length} files`,
        attachments: uploadedAttachments
      }
    });
  } catch (error) {
    console.error('Error adding attachments:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to add attachments' }
    });
  }
};

exports.deleteAttachment = async (req, res) => {
  const { attachmentId } = req.params;

  try {
    const attachment = await Attachment.findByPk(attachmentId);
    if (!attachment) {
      return res.status(404).json({
        success: false,
        error: { code: 'ATTACHMENT_NOT_FOUND', message: 'Attachment not found' }
      });
    }

    // Delete from Google Drive
    try {
      await googleDriveService.deleteFile(attachment.googleDriveId);
    } catch (driveError) {
      console.error('Error deleting from Google Drive:', driveError);
      // Continue with database deletion even if Google Drive deletion fails
    }

    // Delete from database
    await attachment.destroy();

    res.status(200).json({
      success: true,
      data: {
        message: 'Attachment deleted successfully'
      }
    });
  } catch (error) {
    console.error('Error deleting attachment:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to delete attachment' }
    });
  }
};

exports.toggleVote = async (req, res) => {
  const { postId } = req.params;
  const userId = req.user.id;
  
  try {
    const post = await FeedbackPost.findByPk(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        error: { code: 'POST_NOT_FOUND', message: 'Feedback post not found' }
      });
    }

    // Check if user has already voted
    const existingVote = await Vote.findOne({
      where: { userId, postId }
    });

    let voted = false;
    
    if (existingVote) {
      // Remove vote if already exists
      await existingVote.destroy();
      voted = false;
    } else {
      // Add vote if doesn't exist
      await Vote.create({ userId, postId });
      voted = true;
    }

    // Get current vote count
    const voteCount = await Vote.count({ where: { postId } });

    res.status(200).json({ 
      success: true, 
      data: { 
        voted, 
        voteCount 
      } 
    });
  } catch (error) {
    console.error('Error toggling vote:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to toggle vote' }
    });
  }
};