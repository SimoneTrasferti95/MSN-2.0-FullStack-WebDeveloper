import express from 'express';

import upload from '../Config/multer';
import authMiddleware from '../MIDDLEWARE/auth.middleware';

import {
  uploadAvatar,
  uploadChatImage,
  uploadChatAudio
} from '../CONTROLLER/upload.controller';

const router = express.Router();

router.post(
  '/avatar',
  authMiddleware,
  upload.single('avatar'),
  uploadAvatar
);

router.post(
  '/chat-image',
  authMiddleware,
  upload.single('image'),
  uploadChatImage
);

router.post(
  '/chat-audio',
  authMiddleware,
  upload.single('audio'),
  uploadChatAudio
);

export default router;