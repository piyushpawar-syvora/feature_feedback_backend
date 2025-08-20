const express = require('express');
const router = express.Router();
const authenticateWallet = require('../middlewares/authenticateWallet');
const checkRole = require('../middlewares/checkRole');
const commentController = require('../controllers/comment.controller');

router
    .get('/:postId/comments', commentController.getComments)
    .post('/:postId/comments', authenticateWallet, checkRole(['user', 'admin']), commentController.addComment)
    .delete('/comments/:commentId', authenticateWallet, checkRole(['admin']), commentController.deleteComment);

module.exports = router;
