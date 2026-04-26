import { Router } from 'express';
import { protectRoute, upload } from '../middleware/authMiddleware.js';
import { getChats, createChat, uploadWallpaper, removeWallpaper, addMemberToGroup, removeMemberFromGroup } from '../controllers/chatController.js';

const router = Router();

router.get('/', protectRoute, getChats);
router.post('/', protectRoute, createChat);
router.post('/:chatId/wallpaper', protectRoute, upload.single('wallpaper'), uploadWallpaper);
router.delete('/:chatId/wallpaper', protectRoute, removeWallpaper);
router.post('/:chatId/members/add', protectRoute, addMemberToGroup);
router.post('/:chatId/members/remove', protectRoute, removeMemberFromGroup);

export default router;
