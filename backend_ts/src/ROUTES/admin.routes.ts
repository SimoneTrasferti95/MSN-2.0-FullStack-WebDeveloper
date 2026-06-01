import express from 'express';

import authMiddleware from '../MIDDLEWARE/auth.middleware';
import passwordChangedMiddleware from '../MIDDLEWARE/passwordChanged.middleware';
import adminMiddleware from '../MIDDLEWARE/admin.middleware';

import {
  getPendingUsersController,
  approveUserController,
  rejectUserController,
  createUserController,
  getUsersController,
  deleteUserController,
  setInitialPasswordController,
} from '../CONTROLLER/admin.controller';

const router = express.Router();

router.get(
  '/pending-users',
  authMiddleware,
  passwordChangedMiddleware,
  adminMiddleware,
  getPendingUsersController
);

router.post(
  '/users/:id/approve',
  authMiddleware,
  passwordChangedMiddleware,
  adminMiddleware,
  approveUserController
);

router.post(
  '/users/:id/reject',
  authMiddleware,
  passwordChangedMiddleware,
  adminMiddleware,
  rejectUserController
);

router.post(
  '/create-user',
  authMiddleware,
  passwordChangedMiddleware,
  adminMiddleware,
  createUserController
);

router.get(
  '/users',
  authMiddleware,
  passwordChangedMiddleware,
  adminMiddleware,
  getUsersController
);

router.delete(
  '/users/:id',
  authMiddleware,
  passwordChangedMiddleware,
  adminMiddleware,
  deleteUserController
);

router.post(
  '/set-initial-password',
  authMiddleware,
  passwordChangedMiddleware,
  adminMiddleware,
  setInitialPasswordController
);

export default router;