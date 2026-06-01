import express from 'express';

import {
  register,
  login,
  changePasswordController,
} from '../CONTROLLER/auth.controller';

import authMiddleware from '../MIDDLEWARE/auth.middleware';

import forgotPasswordController from '../CONTROLLER/forgotPassword.controller';
import resetPasswordController from '../CONTROLLER/resetPassword.controller';

const router = express.Router();

router.post('/register', register);

router.post('/login', login);

router.post(
  '/change-password',
  authMiddleware,
  changePasswordController
);

router.post(
  '/forgot-password',
  forgotPasswordController
);

router.post(
  '/reset-password',
  resetPasswordController
);

export default router;