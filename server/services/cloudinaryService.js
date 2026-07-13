import cloudinary from '../config/cloudinary.js';
import { AppError } from '../utils/apiResponse.js';

export const uploadToCloudinary = (fileBuffer, folder = 'quiz-exam') => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) reject(new AppError('Image upload failed', 500));
        else resolve(result);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

export const deleteFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Cloudinary delete error:', error.message);
  }
};

export const uploadAvatar = async (fileBuffer, userId) => {
  const result = await uploadToCloudinary(fileBuffer, `quiz-exam/avatars/${userId}`);
  return result.secure_url;
};

export const uploadQuestionImage = async (fileBuffer) => {
  const result = await uploadToCloudinary(fileBuffer, 'quiz-exam/questions');
  return result.secure_url;
};
