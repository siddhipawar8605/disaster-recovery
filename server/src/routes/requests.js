import { Router } from 'express';
import {
  createRequest, myRequests, getRequest, nearbyRequests,
  listRequests, deleteRequest, reanalyze,
} from '../controllers/requestController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.use(authenticate);

// Victim
router.post('/', authorize('victim'), upload.single('image'), createRequest);
router.get('/mine', authorize('victim'), myRequests);

// Volunteer
router.get('/nearby', authorize('volunteer'), nearbyRequests);

// Admin (and shared)
router.get('/', authorize('admin', 'volunteer'), listRequests);
router.get('/:id', getRequest);
router.post('/:id/reanalyze', authorize('admin'), reanalyze);
router.delete('/:id', authorize('admin'), deleteRequest);

export default router;
