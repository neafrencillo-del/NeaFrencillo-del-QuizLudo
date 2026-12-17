// Week 13 kit: receives ONE picture in a multipart form field. Rename the field, the folder and the
// URL to fit YOUR game (a cover, an avatar, a card image ...). The three rules stay the same.
// The rules a validator cannot check, because the file is not JSON:
//   only PNG or JPEG, at most 1 MB, and a file name WE choose (never the client's).
const multer = require('multer');
const { badRequest, AppError } = require('../errors/app-error');

const TYPES = { 'image/png': '.png', 'image/jpeg': '.jpg' };
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (TYPES[file.mimetype]) return cb(null, true);
    return cb(badRequest('INVALID_FILE_TYPE', 'cover must be a PNG or JPEG picture'));
  },
}).single('cover');

// multer reports problems through a callback; we turn them into our own errors.
function uploadCover(req, res, next) {
  upload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') return next(new AppError(413, 'FILE_TOO_LARGE', 'cover must be at most 1 MB'));
      return next(badRequest('INVALID_UPLOAD', 'send one picture in the form field "cover"'));
    }
    if (error) return next(error);          // our own INVALID_FILE_TYPE, or a parser problem
    if (!req.file) return next(badRequest('COVER_REQUIRED', 'send one picture in the form field "cover"'));
    const isPng = req.file.mimetype === 'image/png' && req.file.buffer.subarray(0, 8).equals(PNG_SIGNATURE);
    const isJpeg = req.file.mimetype === 'image/jpeg'
      && req.file.buffer[0] === 0xff
      && req.file.buffer[1] === 0xd8
      && req.file.buffer[2] === 0xff;
    if (!isPng && !isJpeg) {
      return next(badRequest('INVALID_FILE_TYPE', 'cover must be a PNG or JPEG picture'));
    }
    req.file.coverExtension = TYPES[req.file.mimetype];
    return next();
  });
}

module.exports = uploadCover;
