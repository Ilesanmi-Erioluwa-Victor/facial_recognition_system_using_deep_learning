const multer = require('multer');

const storage = multer.memoryStorage();

function fileFilter(req, file, callback) {
  const allowedTypes = ['image/jpeg', 'image/png'];

  if (!allowedTypes.includes(file.mimetype)) {
    return callback(new Error('Only JPEG and PNG images are allowed.'));
  }

  callback(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

module.exports = upload;
