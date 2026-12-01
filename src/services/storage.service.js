import { cloudinary } from '../config/cloudinary.js';

export function uploadBufferToCloudinary(buffer, folder, resourceType = 'auto') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        if (!result?.secure_url) {
          return reject(new Error('No se recibió la URL segura de Cloudinary'));
        }
        return resolve(result.secure_url);
      }
    );

    stream.end(buffer);
  });
}
