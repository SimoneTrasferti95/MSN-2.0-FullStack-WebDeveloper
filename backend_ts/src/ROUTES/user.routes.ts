import express from 'express';

import authMiddleware from '../MIDDLEWARE/auth.middleware';

import {
  getUsersController,
  getMyProfileController,
  leaveMsn2Controller,
} from '../CONTROLLER/user.controller';

const router = express.Router();

router.get(
  '/me',
  authMiddleware,
  getMyProfileController
);

router.delete(
  '/me',
  authMiddleware,
  leaveMsn2Controller
);

router.get(
  '/',
  authMiddleware,
  getUsersController
);

export default router;