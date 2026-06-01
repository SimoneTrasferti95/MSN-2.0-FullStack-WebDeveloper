import express from 'express';

import authMiddleware from '../MIDDLEWARE/auth.middleware';
import passwordChangedMiddleware from '../MIDDLEWARE/passwordChanged.middleware';

import createCallController from '../CONTROLLER/createCall.controller';
import endCallController from '../CONTROLLER/endCall.controller';
import getMyCallsController from '../CONTROLLER/getMyCalls.controller';

const router = express.Router();

router.get(
  '/calls/my',
  authMiddleware,
  passwordChangedMiddleware,
  getMyCallsController
);

router.post(
  '/rooms/:roomId/calls',
  authMiddleware,
  passwordChangedMiddleware,
  createCallController
);

router.patch(
  '/calls/:callId/end',
  authMiddleware,
  passwordChangedMiddleware,
  endCallController
);

export default router;