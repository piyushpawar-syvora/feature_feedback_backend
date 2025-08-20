const multer = require('multer');
const cloudinaryService = require('../services/cloudinary.service');

const storage = multer.memoryStorage();

const allowedTypes = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv',
  'application/zip',
  'application/x-zip-compressed'
];

const fileFilter = (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Invalid file type'), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 5 }
});

const uploadMultiple = upload.array('files', 5);

const uploadToCloudinary = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) return next();

    const uploadResults = await Promise.all(
      req.files.map(file =>
        cloudinaryService.uploadFile(file.buffer, file.originalname)
          .then(result => ({
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
            ...result
          }))
      )
    );

    req.uploadedFiles = uploadResults;
    next();
  } catch (err) {
    console.error('Cloudinary Upload Error:', err);
    res.status(500).json({
      success: false,
      error: { code: 'UPLOAD_FAILED', message: 'File upload failed' }
    });
  }
};

const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const errorMap = {
      LIMIT_FILE_SIZE: { code: 'FILE_TOO_LARGE', message: 'File size exceeds 10MB' },
      LIMIT_FILE_COUNT: { code: 'TOO_MANY_FILES', message: 'Max 5 files allowed' }
    };
    return res.status(400).json({ success: false, error: errorMap[err.code] });
  }

  if (err.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_FILE_TYPE', message: 'Only images, docs & archives allowed' }
    });
  }

  next(err);
};

module.exports = { uploadMultiple, uploadToCloudinary, handleUploadError };
