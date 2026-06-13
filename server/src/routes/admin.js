import { Router } from 'express';
import {
  stats, listUsers, updateUserRole, deleteUser, mapData,
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/stats', stats);
router.get('/map', mapData);
router.get('/users', listUsers);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);

export default router;
