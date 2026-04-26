import { Router } from 'express';
import { protectRoute } from '../middleware/authMiddleware.js';
import { searchUsers, getUserProfile, updateUserStatus } from '../controllers/userController.js';

const router = Router();

router.get('/search', protectRoute, searchUsers);
router.get('/:userId', protectRoute, getUserProfile);
router.put('/status', protectRoute, updateUserStatus);

export default router;
