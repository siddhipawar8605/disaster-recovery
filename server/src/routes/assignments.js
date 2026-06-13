import { Router } from 'express';
import {
  acceptRequest, updateProgress, myAssignments,
} from '../controllers/assignmentController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, authorize('volunteer'));

router.get('/mine', myAssignments);
router.post('/:id/accept', acceptRequest);
router.patch('/:id/progress', updateProgress);

export default router;
