import { Router } from 'express';
import { protectRoute, upload } from '../middleware/authMiddleware.js';
import { getMessages, sendMessage, sendMediaMessage, deleteMessage, flagMessage } from '../controllers/messageController.js';

const router = Router();

router.get('/:chatId', protectRoute, getMessages);
router.post('/', protectRoute, sendMessage);
router.post('/media', protectRoute, upload.single('media'), sendMediaMessage);
router.delete('/:messageId', protectRoute, deleteMessage);
router.post('/:messageId/flag', protectRoute, flagMessage);

export default router;
