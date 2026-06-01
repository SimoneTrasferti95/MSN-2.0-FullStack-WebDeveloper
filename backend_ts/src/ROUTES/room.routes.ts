import express from 'express';

import authMiddleware from '../MIDDLEWARE/auth.middleware';
import passwordChangedMiddleware from '../MIDDLEWARE/passwordChanged.middleware';

import createRoomController from '../CONTROLLER/createRoom.controller';
import getMyRoomsController from '../CONTROLLER/getMyRooms.controller';
import getRoomMessagesController from '../CONTROLLER/getRoomMessages.controller';
import sendMessageController from '../CONTROLLER/sendMessage.controller';
import updateMessageController from '../CONTROLLER/updateMessage.controller';
import deleteMessageController from '../CONTROLLER/deleteMessage.controller';
import leaveRoomController from '../CONTROLLER/leaveRoom.controller';

const router = express.Router();

router.post(
  '/',
  authMiddleware,
  passwordChangedMiddleware,
  createRoomController
);

router.get(
  '/my',
  authMiddleware,
  passwordChangedMiddleware,
  getMyRoomsController
);

router.get(
  '/:roomId/messages',
  authMiddleware,
  passwordChangedMiddleware,
  getRoomMessagesController
);

router.post(
  '/:roomId/messages',
  authMiddleware,
  passwordChangedMiddleware,
  sendMessageController
);

router.post(
  '/:roomId/leave',
  authMiddleware,
  passwordChangedMiddleware,
  leaveRoomController
);

router.put(
  '/messages/:messageId',
  authMiddleware,
  passwordChangedMiddleware,
  updateMessageController
);

router.delete(
  '/messages/:messageId',
  authMiddleware,
  passwordChangedMiddleware,
  deleteMessageController
);

export default router;