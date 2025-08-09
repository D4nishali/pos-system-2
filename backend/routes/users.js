const express = require('express');
const { 
    getUsers, 
    createUser, 
    updateUser, 
    deleteUser, 
    changePassword 
} = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

const router = express.Router();

router.get('/', authenticate, authorize(['admin', 'manager']), getUsers);
router.post('/', authenticate, authorize(['admin']), createUser);
router.put('/:id', authenticate, authorize(['admin']), updateUser);
router.delete('/:id', authenticate, authorize(['admin']), deleteUser);
router.put('/:id/password', authenticate, changePassword);

module.exports = router;