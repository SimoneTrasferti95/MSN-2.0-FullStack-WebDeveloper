import fs from 'fs';
import path from 'path';
import multer from 'multer';

const uploadPath = path.join(process.cwd(), 'UPLOADS');

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const filename = `${req.user?.id}-${Date.now()}-${Math.round(
      Math.random() * 1e9
    )}${path.extname(file.originalname)}`;

    cb(null, filename);
  }
});

const upload = multer({ storage });

export default upload;