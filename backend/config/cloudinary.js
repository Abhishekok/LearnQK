import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// This storage configuration is optional. 
// It is useful if you want to upload directly via Multer middleware.
// In documentController.js, we use cloudinary.uploader.upload_stream instead 
// to process the file buffer (for PDF parsing) before uploading.
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'learner_documents',
    allowed_formats: ['pdf'],
    resource_type: 'raw',
  },
});

export { cloudinary, storage };
