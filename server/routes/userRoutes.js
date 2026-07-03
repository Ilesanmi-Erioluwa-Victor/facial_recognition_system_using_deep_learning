const express = require('express');
const { listUsers, getUserById, deleteUser } = require('../controllers/userController');

const router = express.Router();

router.get('/', listUsers);
router.get('/:id', getUserById);
router.delete('/:id', deleteUser);

module.exports = router;
