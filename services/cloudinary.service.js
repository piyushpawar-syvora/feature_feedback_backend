const cloudinary = require('cloudinary').v2;
require('dotenv').config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

class CloudinaryService {
  uploadFile(fileBuffer, fileName) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'auto',
          folder: 'feedback_files',
          public_id: `${Date.now()}-${fileName}`
        },
        (err, result) => {
          if (err) return reject(err);
          resolve({
            fileUrl: result.secure_url,
            publicId: result.public_id,
            resourceType: result.resource_type
          });
        }
      );
      stream.end(fileBuffer);
    });
  }

  deleteFile(publicId) {
    return cloudinary.uploader.destroy(publicId, { resource_type: 'auto' });
  }
}

module.exports = new CloudinaryService();
