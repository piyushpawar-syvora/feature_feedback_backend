const express = require('express');
const router = express.Router();
const authenticateWallet = require('../middlewares/authenticateWallet');
const checkRole = require('../middlewares/checkRole');
const feedbackController = require('../controllers/feedback.controller');
const { uploadMultiple, uploadToCloudinary, handleUploadError } = require('../middlewares/upload');

router
    // .get('/', feedbackController.getAllFeedback)
    // .post('/', authenticateWallet, checkRole(['user', 'admin']), feedbackController.addFeedback)
    // .get('/:postId', feedbackController.getFeedbackById)
    // .put('/:postId', authenticateWallet, checkRole(['user', 'admin']), feedbackController.updateFeedback)
    // .delete('/:postId', authenticateWallet, checkRole(['user', 'admin']), feedbackController.deleteFeedback)
    // .get('/attachments/:attachmentId', feedbackController.getAttachment)
    // .post('/:postId/vote', authenticateWallet, checkRole(['user', 'admin']), feedbackController.toggleVote);

    .get('/', feedbackController.getAllFeedback)
    .post('/', uploadMultiple, handleUploadError, uploadToCloudinary, authenticateWallet, checkRole(['user', 'admin']), feedbackController.addFeedback)
    .get('/:postId', feedbackController.getFeedbackById)
    .put('/:postId', authenticateWallet, checkRole(['user', 'admin']), feedbackController.updateFeedback)
    .delete('/:postId', authenticateWallet, checkRole(['admin']), feedbackController.deleteFeedback)
    .get('/attachments/:attachmentId', feedbackController.getAttachment)
    .post('/:postId/attachments', authenticateWallet, checkRole(['user', 'admin']), uploadMultiple, handleUploadError, feedbackController.addAttachments)
    .delete('/attachments/:attachmentId', authenticateWallet, checkRole(['admin']), feedbackController.deleteAttachment)
    .post('/:postId/vote', authenticateWallet, checkRole(['user', 'admin']), feedbackController.toggleVote);

module.exports = router;
