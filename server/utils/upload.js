import multer from 'multer';
import path from 'path';

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
  const allowedDocTypes = /xlsx|xls|csv|pdf/;
  const ext = path.extname(file.originalname).toLowerCase().slice(1);

  if (file.fieldname === 'avatar' || file.fieldname === 'image' || file.fieldname === 'thumbnail') {
    if (allowedImageTypes.test(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  } else if (file.fieldname === 'file' || file.fieldname === 'excel') {
    if (allowedDocTypes.test(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only Excel, CSV, or PDF files are allowed'), false);
    }
  } else {
    cb(null, true);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

export default upload;
