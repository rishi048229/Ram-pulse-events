import fs from 'fs';
import multer from 'multer';

/**
 * Shared upload handling.
 *  - Only images, PDFs and (for the portfolio) common video types are accepted.
 *  - Size is capped so one request cannot fill the disk.
 *  - Files land in a temp folder, are pushed to Cloudinary by the controller, and the
 *    temp copy is always deleted once the response has been sent.
 */
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
const DOC_TYPES = [...IMAGE_TYPES, 'application/pdf'];
const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];

const make = (allowed, maxMb) =>
  multer({
    dest: 'uploads/',
    limits: { fileSize: maxMb * 1024 * 1024, files: 8 },
    fileFilter: (req, file, cb) => {
      if (allowed.includes(file.mimetype)) return cb(null, true);
      return cb(Object.assign(new Error(`"${file.originalname}" is not an accepted file type.`), {
        statusCode: 400, code: 'UNSUPPORTED_FILE',
      }));
    },
  });

export const uploadImages = make(IMAGE_TYPES, 10);
export const uploadDocuments = make(DOC_TYPES, 10);
export const uploadMedia = make([...IMAGE_TYPES, ...VIDEO_TYPES], 60);

/** Delete multer temp files when the request is over, whatever the outcome. */
export const cleanupUploads = (req, res, next) => {
  res.on('close', () => {
    const files = [];
    if (req.file) files.push(req.file);
    if (Array.isArray(req.files)) files.push(...req.files);
    else if (req.files) Object.values(req.files).forEach((list) => files.push(...list));
    for (const f of files) fs.unlink(f.path, () => {});
  });
  next();
};

/** Turn multer's own errors (file too large, too many files) into clean 400s. */
export const uploadErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? 'That file is too large. Photos and documents can be up to 10 MB, videos up to 60 MB.'
      : 'Upload failed. Please check the files and try again.';
    return next(Object.assign(new Error(message), { statusCode: 400, code: 'UPLOAD_REJECTED' }));
  }
  return next(err);
};
