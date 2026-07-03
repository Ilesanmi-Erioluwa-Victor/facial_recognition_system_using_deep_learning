const express = require('express');
const upload = require('../middleware/upload');
const { registerUser, verifyUser, checkLiveness } = require('../controllers/authController');

const router = express.Router();

router.post('/register', upload.single('image'), registerUser);
router.post('/verify', upload.single('image'), verifyUser);
router.post('/check-liveness', upload.fields([
  { name: 'image_open', maxCount: 1 },
  { name: 'image_closed', maxCount: 1 },
]), checkLiveness);

module.exports = router;
