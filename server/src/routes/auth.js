import { Router } from 'express';
import { register, login, me, updateLocation } from '../controllers/authController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, me);
router.patch('/location', authenticate, authorize('volunteer'), updateLocation);

export default router;
