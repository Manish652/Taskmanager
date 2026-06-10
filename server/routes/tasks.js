import { Router } from 'express';
import {
  getTasks,
  createTask,
  updateTask,
  toggleTaskStatus,
  deleteTask,
  getTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// All task routes are protected
router.use(protect);

router.get('/', getTasks);
router.post('/', createTask);
router.get('/:id', getTask);
router.put('/:id', updateTask);
router.patch('/:id/toggle', toggleTaskStatus);
router.delete('/:id', deleteTask);

export default router;
