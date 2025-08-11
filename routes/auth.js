const authController = require('../controllers/authController')
const express = require('express');
const router = express.Router();

router.get('/feature-requests', authController.getAllFeedback);
router.get('/feature-requests/:postId', authController.getFeedbackById);
router.post('/feature-requests', authController.createFeedback);
router.patch('/feature-requests/:postId', authController.updateFeedback);
router.delete('/feature-requests/:postId', authController.deleteFeedback);
router.post('/feature-requests/:postId/vote', authController.toggleVote);
router.get('/feature-requests/:postId/comments', authController.getComments);
router.post('/feature-requests/:postId/comments', authController.addComment);
router.delete('/comments/:commentId', authController.deleteComment);
router.get('/attachments/:attachmentId', authController.getAttachment);

module.exports = router;