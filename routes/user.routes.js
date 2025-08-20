const express = require('express');
const router = express.Router();
const authenticateWallet = require('../middlewares/authenticateWallet');
const checkRole = require('../middlewares/checkRole');
const userController = require('../controllers/user.controller');

// router
//   .post('/', checkRole(['user', 'admin']), userController.addUser)
//   .get('/', userController.getUser)
//   .delete('/:id', checkRole(['admin']), userController.deleteUser)
//   .post('/login', userController.login)                 
//   .patch('/:id/role', authenticateWallet, checkRole(['admin']), userController.updateRole); 


router
    .post('/signup', userController.signup)  
    .post('/login', userController.login)
    .get('/profile/:publicAddress', userController.getUserProfile)     
    .post('/', authenticateWallet, checkRole(['admin']), userController.addUser) 
    .get('/', authenticateWallet, checkRole(['admin']), userController.getUsers)
    .delete('/:id', authenticateWallet, checkRole(['admin']), userController.deleteUser);

module.exports = router;

